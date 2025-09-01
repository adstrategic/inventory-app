# Documentación Completa: Módulo Movkar (Movimientos de Kardex)

## Tabla de Contenidos

1. [Introducción](#introducción)
2. [Arquitectura del Módulo](#arquitectura-del-módulo)
3. [Validator: Validaciones de Entrada](#validator-validaciones-de-entrada)
4. [Service: Lógica de Negocio](#service-lógica-de-negocio)
5. [Flujos de Datos](#flujos-de-datos)
6. [Casos de Uso](#casos-de-uso)
7. [Manejo de Errores](#manejo-de-errores)
8. [Código Futuro: Extensiones Opcionales](#código-futuro-extensiones-opcionales)

---

## Introducción

El módulo **Movkar** es el núcleo del sistema de inventarios, responsable de gestionar todos los movimientos de kardex (entradas y salidas de productos). Este módulo replica la funcionalidad del programa COBOL `CMOVKAR.CBL`, adaptándola a tecnologías modernas mientras mantiene la misma lógica de negocio.

### Propósito Principal

- **Registrar movimientos** de inventario (compras, ventas, traslados, ajustes)
- **Actualizar existencias** en tiempo real a través de múltiples niveles jerárquicos
- **Calcular costos promedio** automáticamente según la metodología de costo promedio ponderado
- **Validar disponibilidad** de stock antes de permitir salidas
- **Mantener trazabilidad** completa de todos los movimientos

### Características Técnicas

- **Transacciones atómicas** para garantizar consistencia
- **Validaciones en cascada** siguiendo reglas de negocio del COBOL
- **Actualización jerárquica** de kardex (3 niveles: Kardex → KardexLote → KardexDet)
- **Multitenancy** por organización
- **Auditoría completa** con usuario y timestamps

---

## Arquitectura del Módulo

### Estructura de Archivos

```
src/api/movkar/
├── movkar.validator.ts    # Validaciones con Zod
├── movkar.service.ts      # Lógica de negocio
└── movkar.controller.ts   # Controladores HTTP (futuro)
```

### Jerarquía de Datos

```
┌─────────────────────────────────────────────────────┐
│ Kardex (Producto-Almacén)                           │
│ - Totales generales del producto                    │
│ - Existencia final, entradas, salidas               │
│ - Costo promedio consolidado                        │
└─────────────────┬───────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────┐
│ KardexLote (Producto-Almacén-Lote-Ciudad)           │
│ - Totales por lote específico                       │
│ - Existencia, entradas, salidas del lote            │
│ - Costo promedio del lote                           │
└─────────────────┬───────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────┐
│ KardexDet (Producto-Almacén-Lote-Ciudad-Fecha)      │
│ - Resumen diario por lote                           │
│ - Movimientos del día                               │
│ - Saldos al final del día                           │
└─────────────────┬───────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────┐
│ Movkar (Transacciones Individuales)                 │
│ - Cada movimiento específico                        │
│ - Detalles completos de la transacción              │
│ - Referencias a proveedor/cliente                   │
└─────────────────────────────────────────────────────┘
```

---

## Validator: Validaciones de Entrada

### Schema Principal: `movimientoKardexSchema`

```typescript
export const movimientoKardexSchema = z
  .object({
    // Campos de identificación
    MVTipoMovimientoId: z.number().int().min(1),
    MVLote: z.number().int().min(1),

    // Relaciones opcionales
    MVProveedorId: z.number().int().optional().nullable(),
    MVClienteId: z.number().int().optional().nullable(),

    // Datos de transacción
    MVFecha: z.date().refine((fecha) => fecha <= new Date()),
    MVPedido: z.number().min(0).max(999),
    MVNroDocumento: z.number().min(1).max(9999999),

    // Cantidades y valores
    MVCantidad: z.number().min(0.01).max(9999999),
    MVCostoPrecio: z.number().min(0).max(999999999.99),
    MVDescuento: z.number().min(0).optional().default(0),
    MVImpuesto: z.number().min(0).optional().default(0),

    // Campo requerido para lógica interna
    kardexLoteId: z.number().int().min(1),

    // Campos opcionales para UI
    descripcionProducto: z.string().optional(),
    referenciaProducto: z.string().optional(),
    nombreProveedor: z.string().optional(),
    nombreCliente: z.string().optional(),
  })
  .refine(/* validaciones cruzadas */);
```

#### Validaciones Específicas

**1. Tipo de Movimiento**

- Debe existir en tabla `TMOVKAR`
- Determina si es entrada (1) o salida (2)
- Controla validaciones específicas por tipo

**2. Fecha de Movimiento**

- No puede ser futura
- Se valida contra período cerrado en service
- Equivale a validación COBOL líneas 314-318

**3. Número de Documento**

- Límite de 7 dígitos (igual que COBOL)
- Referencia a factura, remisión, etc.
- Requerido para trazabilidad

**4. Cantidad y Costo**

- Cantidad mínima 0.01 (no puede ser cero)
- Formato decimal coincide con límites COBOL
- Costo puede ser cero (productos sin costo)

---

## Service: Lógica de Negocio

### Operación Principal: `crearMovimiento()`

**Propósito**: Función central que crea un movimiento y actualiza toda la jerarquía de kardex.

#### Flujo Completo

```typescript
export const crearMovimiento = async (data, usuario: string) => {
  return prisma.$transaction(async (tx) => {
    // 1. VALIDACIONES INICIALES
    const tipoMovimiento = await validarTipoMovimiento(
      data.MVTipoMovimientoId,
      organizacionId
    );

    await validarMesCerrado(data.MVFecha, organizacionId);

    // 2. CREAR/OBTENER JERARQUÍA DE KARDEX
    const kardex = await obtenerOCrearKardex(/* ... */);
    const kardexLote = await obtenerOCrearKardexLote(/* ... */);

    // 3. VALIDACIONES ESPECÍFICAS
    if (tipoMovimiento.TTipo === 2 && tipoMovimiento.TAfecta) {
      // Validar existencias para salidas
      const existenciaLote = Number(kardexLote.KLExistenciaFin);

      if (existenciaLote <= 0) {
        throw new Error(
          "No puede hacer salidas con existencias en cero en este lote"
        );
      }

      if (data.MVCantidad > existenciaLote) {
        throw new Error("No hay existencias suficientes en este lote");
      }
    }

    await validarProveedorCliente(/* ... */);

    // 4. CREAR ESTRUCTURAS Y MOVIMIENTO
    const kardexDet = await obtenerOCrearKardexDet(/* ... */);
    const siguienteSecuencia = await obtenerSiguienteSecuencia(/* ... */);
    const nuevoMovimiento = await tx.movkar.create({
      /* ... */
    });

    // 5. ACTUALIZAR JERARQUÍA COMPLETA DE KARDEX
    if (tipoMovimiento.TAfecta) {
      await actualizarKardexDet(/* ... */);
      await actualizarKardexLote(/* ... */);
      await actualizarKardexPadre(/* ... */);
    }

    return nuevoMovimiento;
  });
};
```

### Funciones de Actualización de Kardex

#### `actualizarKardexLote()`

**Propósito**: Actualizar totales y costos en el nivel de lote.

```typescript
async function actualizarKardexLote(
  tx,
  kardexLoteId,
  tipoMovimiento,
  cantidad,
  costo
) {
  const kardexLote = await tx.kardexLote.findUnique({
    where: { KLId: kardexLoteId },
  });

  if (tipoMovimiento === 1) {
    // ENTRADA - Cálculo de costo promedio ponderado
    const nuevaExistencia = existenciaActual + cantidad;
    const costoPromedio =
      nuevaExistencia > 0
        ? (existenciaActual * costoPromedioActual + cantidad * costo) /
          nuevaExistencia
        : costo;

    await tx.kardexLote.update({
      where: { KLId: kardexLoteId },
      data: {
        KLExistenciaFin: nuevaExistencia,
        KLEntradas: entradasActuales + cantidad,
        KLValorEntradas: valorEntradasActual + cantidad * costo,
        KLCostoUltimo: costo,
        KLCostoPromedio: costoPromedio,
      },
    });
  } else {
    // SALIDA - Usar costo promedio existente
    await tx.kardexLote.update({
      where: { KLId: kardexLoteId },
      data: {
        KLExistenciaFin: existenciaActual - cantidad,
        KLSalidas: salidasActuales + cantidad,
        KLValorSalidas: valorSalidasActual + cantidad * costoPromedioActual,
      },
    });
  }
}
```

#### `actualizarKardexPadre()`

**Propósito**: Consolidar todos los lotes en el kardex padre.

```typescript
async function actualizarKardexPadre(tx, kardexId) {
  // Agregar todos los lotes para obtener totales
  const totales = await tx.kardexLote.aggregate({
    where: { KLKardexId: kardexId },
    _sum: {
      KLExistenciaFin: true,
      KLEntradas: true,
      KLSalidas: true,
      KLValorEntradas: true,
      KLValorSalidas: true,
    },
    _avg: {
      KLCostoPromedio: true,
    },
  });

  await tx.kardex.update({
    where: { KId: kardexId },
    data: {
      KExistenciaFin: totales._sum.KLExistenciaFin || 0,
      KEntradas: totales._sum.KLEntradas || 0,
      KSalidas: totales._sum.KLSalidas || 0,
      KValorEntradas: totales._sum.KLValorEntradas || 0,
      KValorSalidas: totales._sum.KLValorSalidas || 0,
      KCostoPromedio: totales._avg.KLCostoPromedio || 0,
    },
  });
}
```

---

## Casos de Uso

### Caso 1: Compra de Mercancía

**Escenario**: Entrada de 100 unidades de aceite, lote 1001, costo $25.50

```typescript
const entradaCompra = {
  MVTipoMovimientoId: 1, // Tipo "Compra"
  MVLote: 1001,
  MVProveedorId: 5, // Proveedor ABC
  MVCantidad: 100,
  MVCostoPrecio: 25.5,
  // ... resto de campos
};

// Resultado esperado:
// Kardex: +100 unidades, costo promedio $25.50
// KardexLote 1001: +100 unidades, costo $25.50
// KardexDet: +100 entradas
// Movkar: Registro de compra creado
```

### Caso 2: Venta de Mercancía

**Escenario**: Salida de 30 unidades del lote 1001

```typescript
const salidaVenta = {
  MVTipoMovimientoId: 2, // Tipo "Venta"
  MVLote: 1001,
  MVClienteId: 15, // Cliente XYZ
  MVCantidad: 30,
  MVCostoPrecio: 35.0, // Precio de venta
  // ... resto de campos
};

// Validaciones específicas:
// ✅ Verificar que lote 1001 tiene ≥ 30 unidades
// ✅ Cliente existe

// Resultado:
// Kardex: 70 unidades, costo promedio $25.50 (sin cambio)
// KardexLote 1001: 70 unidades, +30 salidas
// Valor de salida: 30 × $25.50 = $765.00
```

---

## Manejo de Errores

### Tipos de Errores

#### 1. Errores de Validación (400)

```typescript
{
  "error": "La cantidad debe ser mayor a 0.",
  "field": "MVCantidad",
  "code": "VALIDATION_ERROR"
}
```

#### 2. Errores de Negocio (422)

```typescript
{
  "error": "No hay existencias suficientes en este lote",
  "availableStock": 45,
  "requestedAmount": 60,
  "code": "INSUFFICIENT_STOCK"
}
```

#### 3. Errores de Sistema (500)

```typescript
{
  "error": "Error interno del servidor",
  "code": "DATABASE_ERROR"
}
```

---

## Código Futuro: Extensiones Opcionales

_Las siguientes funcionalidades no están implementadas pero están preparadas para el futuro._

### 1. Actualización de PROVED (Historial de Compras)

```typescript
/**
 * Actualiza el historial de compras por proveedor
 * Equivalente a ACTUALICE-PROVED en COBOL líneas 832-845
 */
async function actualizarProved(tx, movimiento, organizacionId, usuario) {
  // Solo para movimientos de entrada con proveedor
  if (movimiento.tipoMovimiento.TTipo !== 1 || !movimiento.MVProveedorId) {
    return;
  }

  await tx.proved.create({
    data: {
      POrganizacionId: organizacionId,
      PProveedorId: movimiento.MVProveedorId,
      PInvcaruniId: movimiento.invcaruniId,
      PCiudadId: movimiento.ciudadId,
      PNro: BigInt(movimiento.MVNroDocumento),
      PCostoUltimo: movimiento.MVCostoPrecio,
      PFecha: movimiento.MVFecha,
      POrgSecuencia: await obtenerSiguienteSecuenciaProved(tx, organizacionId),
      usuario,
    },
  });
}

// Integrar en crearMovimiento() después de actualizar kardex:
await actualizarProved(tx, datosMovimiento, organizacionId, usuario);
```

### 2. Validaciones de Pedidos de Sucursal

```typescript
/**
 * Valida cantidades contra pedidos de sucursal
 * Equivalente a CANT-SUC en COBOL líneas 1191-1220
 */
async function validarPedidoSucursal(tx, data) {
  if (data.MVPedido === 0) return;

  const pedido = await tx.pdsucu.findFirst({
    where: {
      PSOrganizacionId: data.organizacionId,
      PSInvcaruniId: data.MVInvcaruniId,
      PSPedido: data.MVPedido.toString(),
    },
  });

  if (!pedido) {
    throw new Error("Pedido no encontrado");
  }

  if (!pedido.PSAProbado) {
    throw new Error("Pedido no aprobado, no se realizará remisión");
  }

  if (data.MVCantidad > Number(pedido.PSCantidadPedida)) {
    throw new Error("Cantidad mayor a la pedida");
  }

  const totalEntregado = Number(pedido.PSCantidadEntregada) + data.MVCantidad;
  if (totalEntregado > Number(pedido.PSCantidadPedida)) {
    throw new Error("Pedido ya remisionado");
  }
}

/**
 * Actualiza cantidades entregadas en pedidos
 * Equivalente a ACTU-PED-SUC en COBOL líneas 1157-1189
 */
async function actualizarPedidoSucursal(tx, data) {
  if (data.MVPedido === 0) return;

  await tx.pdsucu.updateMany({
    where: {
      PSOrganizacionId: data.organizacionId,
      PSInvcaruniId: data.MVInvcaruniId,
      PSPedido: data.MVPedido.toString(),
    },
    data: {
      PSCantidadEntregada: {
        increment: data.MVCantidad,
      },
      PSFechaUltimaEntrega: data.MVFecha,
    },
  });
}

// Integrar en validator agregando:
export const movimientoConPedidosSchema = movimientoKardexSchema.extend({
  validarPedidos: z.boolean().default(false),
});

// Integrar en crearMovimiento():
// Antes de crear el movimiento:
if (data.validarPedidos && tipoMovimiento.TPedido) {
  await validarPedidoSucursal(tx, movimientoData);
}

// Después de actualizar kardex:
if (data.validarPedidos && tipoMovimiento.TPedido) {
  await actualizarPedidoSucursal(tx, movimientoData);
}
```

### 3. Función de Servicio Extendida

```typescript
/**
 * Versión extendida que incluye pedidos y PROVED
 */
export const crearMovimientoCompleto = async (data, usuario) => {
  return prisma.$transaction(async (tx) => {
    // Flujo normal de crearMovimiento...
    const nuevoMovimiento = await crearMovimientoBase(
      tx,
      data.movimiento,
      usuario
    );

    // Extensiones opcionales
    if (data.actualizarPedidos) {
      await actualizarPedidoSucursal(tx, movimientoData);
    }

    // Actualizar PROVED para entradas
    await actualizarProved(tx, movimientoData, organizacionId, usuario);

    return nuevoMovimiento;
  });
};
```

---

**Nota**: El módulo base actual proporciona toda la funcionalidad esencial de kardex. Las extensiones están diseñadas para implementarse cuando sean necesarias según los requerimientos específicos del negocio.
