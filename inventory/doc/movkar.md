# Documentación Completa: Módulo Movkar (Movimientos de Kardex)

## Tabla de Contenidos

1. [Introducción](#introducción)
2. [Arquitectura del Módulo](#arquitectura-del-módulo)
3. [Conceptos Fundamentales](#conceptos-fundamentales)
4. [Validator: Validaciones de Entrada](#validator-validaciones-de-entrada)
5. [Service: Lógica de Negocio](#service-lógica-de-negocio)
6. [Nueva Implementación FIFO](#nueva-implementación-fifo)
7. [Flujos de Datos Detallados](#flujos-de-datos-detallados)
8. [Casos de Uso Prácticos](#casos-de-uso-prácticos)
9. [Manejo de Errores](#manejo-de-errores)
10. [Código Futuro: Extensiones Opcionales](#código-futuro-extensiones-opcionales)

---

## Introducción

El módulo **Movkar** es el núcleo del sistema de inventarios, responsable de gestionar todos los movimientos de kardex (entradas y salidas de productos). Este módulo replica la funcionalidad del programa COBOL `CMOVKAR.CBL`, adaptándola a tecnologías modernas con una **implementación FIFO avanzada** para salidas de inventario.

### Propósito Principal

- **Registrar movimientos** de inventario (compras, ventas, traslados, ajustes)
- **Actualizar existencias** en tiempo real a través de múltiples niveles jerárquicos
- **Calcular costos promedio** automáticamente según la metodología de costo promedio ponderado
- **Validar disponibilidad** de stock antes de permitir salidas
- **Implementar FIFO** (First In, First Out) para salidas automáticas de inventario
- **Mantener trazabilidad** completa de todos los movimientos con separación de documentos y lotes
- **Gestionar múltiples lotes** automáticamente en una sola operación de salida

### Características Técnicas Avanzadas

- **Transacciones atómicas** para garantizar consistencia
- **Lógica FIFO inteligente** que distribuye automáticamente entre lotes más antiguos
- **Separación conceptual** entre NroDocumento (documento comercial) y Lote (identificador de inventario)
- **Validaciones en cascada** siguiendo reglas de negocio del COBOL
- **Actualización jerárquica** de kardex (4 niveles: Kardex → KardexLote → KardexDet → Movkar)
- **Procesamiento diferenciado** para entradas vs salidas
- **Multitenancy** por organización
- **Auditoría completa** con usuario y timestamps
- **Optimización de inventario** usando fechas de última entrada para FIFO

---

## Arquitectura del Módulo

### Estructura de Archivos

```
src/api/movkar/
├── movkar.validator.ts    # Validaciones con Zod
├── movkar.service.ts      # Lógica de negocio
└── movkar.controller.ts   # Controladores HTTP (futuro)
```

### Jerarquía de Datos Actualizada

```
┌─────────────────────────────────────────────────────┐
│ Kardex (Producto-Almacén) - NIVEL 1                 │
│ - Totales generales consolidados de todos los lotes │
│ - Existencia final total, entradas, salidas         │
│ - Costo promedio consolidado                        │
│ - Base para validaciones de inventario total        │
└─────────────────┬───────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────┐
│ KardexLote (Producto-Almacén-Lote-Ciudad) - NIVEL 2 │
│ - Totales por lote específico                       │
│ - KLFechaUltimaEntrada (CRÍTICO para FIFO)          │
│ - Existencia, entradas, salidas del lote            │
│ - Costo promedio del lote                           │
│ - Usado para determinar orden FIFO                  │
└─────────────────┬───────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────┐
│ KardexDet (Producto-Almacén-Lote-Ciudad-Fecha) - LV3│
│ - Resumen diario por lote                           │
│ - Movimientos del día agrupados                     │
│ - Saldos al final del día                           │
│ - Punto de conexión con movimientos individuales    │
└─────────────────┬───────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────┐
│ Movkar (Transacciones Individuales) - NIVEL 4       │
│ - MVNroDocumento: Documento comercial del usuario   │
│ - MVLote: Identificador del lote específico usado   │
│ - Detalles completos de cada transacción            │
│ - Referencias a proveedor/cliente                   │
│ - En FIFO: múltiples Movkar con mismo NroDocumento  │
└─────────────────────────────────────────────────────┘
```

### Conceptos Clave de la Nueva Implementación

**1. Separación NroDocumento vs Lote:**

- `MVNroDocumento`: El documento comercial (factura, remisión) que ingresa el usuario
- `MVLote`: El identificador específico del lote de inventario que se afecta
- En FIFO: Mismo `MVNroDocumento`, diferentes `MVLote` por cada lote usado

**2. Lógica FIFO Inteligente:**

- Busca lotes con inventario disponible (`KLExistenciaFin > 0`)
- Ordena por `KLFechaUltimaEntrada` ascendente (más antiguo primero)
- Intenta usar un solo lote si tiene suficiente inventario
- Solo distribuye entre múltiples lotes cuando es necesario

**3. Flujos Diferenciados:**

- **Entradas**: Usan exactamente el lote que especifica el usuario
- **Salidas**: Pueden usar lotes diferentes según disponibilidad FIFO

---

## Conceptos Fundamentales

### Diferencia Crítica: NroDocumento vs Lote

La nueva implementación introduce una separación conceptual fundamental:

#### **MVNroDocumento (Documento Comercial)**

```typescript
// Ejemplo: Usuario registra una venta
const ventaData = {
  MVNroDocumento: 12345, // Número de la factura de venta
  MVLote: 1001, // Lote que el usuario especifica (puede ser ignorado en salidas)
  MVCantidad: 200, // Cantidad solicitada
  // ... otros campos
};
```

**Características:**

- Es el documento que maneja el usuario (factura, remisión, orden de compra)
- Se mantiene **igual** en todos los movimientos de una operación
- Usado para trazabilidad y reportes comerciales
- Requerido siempre, ingresado por el usuario

#### **MVLote (Identificador de Inventario)**

```typescript
// En una salida FIFO, el sistema puede crear múltiples movimientos:
// Movimiento 1: MVNroDocumento=12345, MVLote=1001, MVCantidad=150
// Movimiento 2: MVNroDocumento=12345, MVLote=1002, MVCantidad=50
// Total: 200 unidades de la misma factura 12345, pero de lotes diferentes
```

**Características:**

- Identifica el lote específico de inventario que se afecta
- En entradas: usa el lote exacto del usuario
- En salidas: el sistema determina qué lote(s) usar según FIFO
- Puede ser **diferente** en cada movimiento de una operación FIFO

### Tipos de Movimiento y Comportamiento

#### **Tipo 1: ENTRADAS (Compras, Ajustes Positivos)**

```
Usuario especifica: NroDocumento=12345, Lote=1001, Cantidad=100
Sistema crea: 1 movimiento con esos datos exactos
Resultado: KardexLote 1001 se actualiza con +100 unidades
```

**Proceso:**

1. Usar lote exacto del usuario
2. Actualizar `KLFechaUltimaEntrada` para futuros FIFO
3. Crear un solo movimiento
4. Actualizar jerarquía de kardex

#### **Tipo 2: SALIDAS (Ventas, Ajustes Negativos)**

```
Usuario especifica: NroDocumento=67890, Lote=cualquiera, Cantidad=200
Sistema analiza: Lote 1001 tiene 150, Lote 1002 tiene 100
Sistema crea: 2 movimientos automáticamente
  - Movimiento 1: NroDocumento=67890, Lote=1001, Cantidad=150
  - Movimiento 2: NroDocumento=67890, Lote=1002, Cantidad=50
```

**Proceso FIFO:**

1. Validar inventario total suficiente
2. Buscar lotes con inventario (ordenados por fecha)
3. Distribuir cantidad entre lotes más antiguos
4. Crear múltiples movimientos si es necesario
5. Actualizar jerarquía de kardex

### Campo Clave: KLFechaUltimaEntrada

Este campo en la tabla `KardexLote` es **crítico** para el funcionamiento FIFO:

```sql
-- En cada ENTRADA, se actualiza este campo
UPDATE kardex_lote
SET KLFechaUltimaEntrada = '2024-01-15'  -- Fecha del movimiento
WHERE KLId = 123;

-- En SALIDAS, se usa para ordenar FIFO
SELECT * FROM kardex_lote
WHERE KLKardexId = 456 AND KLExistenciaFin > 0
ORDER BY KLFechaUltimaEntrada ASC;  -- Más antiguo primero
```

**Propósito:**

- Determinar qué lotes son más "antiguos" para FIFO
- Se actualiza solo en entradas, no en salidas
- Permite trazabilidad temporal de cuándo llegó cada lote

### Validaciones por Tipo de Movimiento

#### **Validaciones para Entradas:**

```typescript
// Validaciones específicas para entradas
if (tipoMovimiento.TTipo === 1) {
  // 1. Debe tener proveedor
  if (!data.MVProveedorId) {
    throw new Error("Requiere proveedor para entradas");
  }

  // 2. Proveedor debe existir y estar activo
  // 3. Lote se usa exactamente como lo especifica el usuario
  // 4. No hay validaciones de inventario disponible
}
```

#### **Validaciones para Salidas:**

```typescript
// Validaciones específicas para salidas
if (tipoMovimiento.TTipo === 2) {
  // 1. Debe tener cliente
  if (!data.MVClienteId) {
    throw new Error("Requiere cliente para salidas");
  }

  // 2. Cliente debe existir y estar activo
  // 3. Debe haber inventario total suficiente
  const inventarioTotal = await validarInventarioTotal(kardexId);
  if (data.MVCantidad > inventarioTotal) {
    throw new Error("No hay inventario suficiente");
  }

  // 4. El lote del usuario se ignora, sistema usa FIFO
}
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

### Arquitectura de la Nueva Implementación

La nueva implementación separa claramente el procesamiento de **entradas** y **salidas**, cada una con su lógica específica optimizada:

```typescript
export const crearMovimiento = async (data, usuario: string) => {
  return prisma.$transaction(async (tx) => {
    // FASE 1: Validaciones comunes
    const tipoMovimiento = await validarTipoMovimiento(
      data.MVTipoMovimientoId,
      organizacionId
    );
    await validarMesCerrado(data.MVFecha, organizacionId);
    const kardex = await obtenerOCrearKardex(
      tx,
      organizacionId,
      invcaruniId,
      almacenId,
      usuario
    );
    await validarProveedorCliente(
      tipoMovimiento,
      data.MVProveedorId,
      data.MVClienteId,
      organizacionId
    );

    // FASE 2: Procesamiento diferenciado por tipo
    if (tipoMovimiento.TTipo === 1) {
      // ============ ENTRADA ============
      return await procesarEntrada(
        tx,
        kardex,
        data,
        tipoMovimiento,
        organizacionId,
        invcaruniId,
        almacenId,
        ciudadId,
        usuario
      );
    } else {
      // ============ SALIDA ============
      return await procesarSalida(
        tx,
        kardex,
        data,
        tipoMovimiento,
        organizacionId,
        invcaruniId,
        almacenId,
        ciudadId,
        usuario
      );
    }
  });
};
```

### Función `procesarEntrada()` - Detalle Completo

**Propósito**: Procesar entradas de inventario usando el lote exacto del usuario.

```typescript
async function procesarEntrada(
  tx: Prisma.TransactionClient,
  kardex: any, // Kardex padre ya creado/obtenido
  data: MovimientoKardexDto & { invcaruniId: number; almacenId: number; organizacionId: string; ciudadId: number; },
  tipoMovimiento: any,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  usuario: string
): Promise<any> {
```

#### **Paso 1: Crear/Obtener KardexLote con Lote del Usuario**

```typescript
// El lote que especifica el usuario se usa EXACTAMENTE
const kardexLote = await obtenerOCrearKardexLote(
  tx,
  kardex.KId, // ID del kardex padre
  data.MVLote, // Lote EXACTO del usuario
  ciudadId,
  organizacionId,
  invcaruniId,
  almacenId,
  usuario
);
```

**Comportamiento de `obtenerOCrearKardexLote()`:**

- Si existe `KardexLote` para ese lote específico → lo retorna
- Si no existe → lo crea con `KLFechaUltimaEntrada = new Date()`
- Nunca modifica lotes existentes, solo crea nuevos si es necesario

#### **Paso 2: Crear/Obtener KardexDet por Fecha**

```typescript
// Agrupa movimientos del mismo lote en la misma fecha
let kardexDet = await obtenerOCrearKardexDet(
  tx,
  kardexLote.KLId, // ID del lote específico
  organizacionId,
  invcaruniId,
  almacenId,
  ciudadId,
  data.MVLote, // Mismo lote del usuario
  data.MVFecha, // Fecha del movimiento
  usuario
);
```

#### **Paso 3: Generar Secuencias Únicas**

```typescript
// Cada movimiento necesita secuencias únicas para trazabilidad
const siguienteOrgSecuencia = await obtenerSiguienteOrgSecuencia(
  tx,
  organizacionId
);
const siguienteSecuencial = await obtenerSiguienteSecuencial(
  tx,
  organizacionId
);
```

#### **Paso 4: Crear el Movimiento Individual**

```typescript
const nuevoMovimiento = await tx.movkar.create({
  data: {
    MVKardexDetId: kardexDet.KDId,
    MVTipoMovimientoId: data.MVTipoMovimientoId,
    MVLote: data.MVLote, // Lote EXACTO del usuario
    MVNroDocumento: data.MVNroDocumento, // Documento EXACTO del usuario
    MVCantidad: data.MVCantidad,
    MVCostoPrecio: data.MVCostoPrecio,
    // ... resto de campos estándar
    MVOrgSecuencia: siguienteOrgSecuencia,
    MVSecuencial: siguienteSecuencial,
    usuario,
  },
});
```

#### **Paso 5: Actualizar Jerarquía Completa (Solo si Afecta Inventario)**

```typescript
if (tipoMovimiento.TAfecta) {
  // 5.1 Actualizar KardexDet (resumen diario)
  await actualizarKardexDet(
    tx,
    kardexDet.KDId,
    tipoMovimiento.TTipo,
    data.MVCantidad,
    data.MVCostoPrecio
  );

  // 5.2 Actualizar KardexLote (totales del lote + FECHA CRÍTICA)
  await actualizarKardexLote({
    tx,
    kardexLoteId: kardexLote.KLId,
    tipoMovimiento: tipoMovimiento.TTipo,
    cantidad: data.MVCantidad,
    costo: data.MVCostoPrecio,
    fechaMovimiento: data.MVFecha, // ¡CRÍTICO! Actualiza KLFechaUltimaEntrada
  });

  // 5.3 Actualizar Kardex padre (consolidado de todos los lotes)
  await actualizarKardexPadre(tx, kardex.KId);
}
```

**Resultado de una Entrada:**

- ✅ Un solo movimiento `Movkar` creado
- ✅ `KLFechaUltimaEntrada` actualizada para futuros FIFO
- ✅ Jerarquía completa actualizada (KardexDet → KardexLote → Kardex)

---

## Nueva Implementación FIFO

### Función `procesarSalida()` - Arquitectura FIFO

**Propósito**: Procesar salidas de inventario usando lógica FIFO automática.

```typescript
async function procesarSalida(
  tx: Prisma.TransactionClient,
  kardex: any,
  data: MovimientoKardexDto & { /* ... */ },
  tipoMovimiento: any,
  organizacionId: string,
  invcaruniId: number,
  almacenId: number,
  ciudadId: number,
  usuario: string
): Promise<any[]> { // ¡Retorna ARRAY de movimientos!
```

#### **Paso 1: Validación de Inventario Total**

```typescript
if (tipoMovimiento.TAfecta) {
  const existenciaTotal = Number(kardex.KExistenciaFin);

  if (existenciaTotal <= 0) {
    throw new Error("No puede hacer salidas con existencias en cero");
  }

  if (data.MVCantidad > existenciaTotal) {
    throw new Error("No hay existencias suficientes en inventario total");
  }

  // Continúa con FIFO...
}
```

**Diferencia Clave con Entradas:**

- En entradas: no valida inventario (porque está agregando)
- En salidas: valida contra inventario TOTAL del kardex padre
- No valida contra lotes individuales, solo contra el total disponible

#### **Paso 2: Delegación a Lógica FIFO**

```typescript
// Procesar salida usando lógica FIFO
const movimientosCreados = await procesarSalidaFIFO(
  tx,
  kardex.KId, // ID del kardex padre
  data.MVCantidad, // Cantidad total solicitada
  data.MVNroDocumento, // Documento del usuario (se mantiene igual)
  data.MVTipoMovimientoId,
  data.MVFecha,
  data.MVCostoPrecio,
  data.MVDescuento || 0,
  data.MVImpuesto || 0,
  data.MVPedido,
  organizacionId,
  invcaruniId,
  almacenId,
  ciudadId,
  data.MVProveedorId || null,
  data.MVClienteId || null,
  usuario
);

// Actualizar Kardex padre después de todos los movimientos
await actualizarKardexPadre(tx, kardex.KId);

return movimientosCreados; // Array de 1 o más movimientos
```

### Función `procesarSalidaFIFO()` - Corazón del Sistema

**Propósito**: Distribuir la cantidad solicitada entre lotes disponibles usando FIFO.

#### **Paso 1: Buscar Lotes con Inventario Disponible**

```typescript
async function buscarLotesConInventario(
  tx: Prisma.TransactionClient,
  kardexId: number
): Promise<any[]> {
  const lotesConInventario = await tx.kardexLote.findMany({
    where: {
      KLKardexId: kardexId,
      KLExistenciaFin: {
        gt: 0, // Solo lotes con inventario disponible
      },
    },
    orderBy: {
      KLFechaUltimaEntrada: "asc", // FIFO: más antiguo primero
    },
  });

  return lotesConInventario;
}
```

**Lógica del Query:**

- `KLKardexId = kardexId`: Solo lotes del producto-almacén específico
- `KLExistenciaFin > 0`: Solo lotes que tienen inventario
- `ORDER BY KLFechaUltimaEntrada ASC`: Más antiguo primero (FIFO)

#### **Paso 2: Distribución Inteligente**

```typescript
const lotesDisponibles = await buscarLotesConInventario(tx, kardexId);

if (lotesDisponibles.length === 0) {
  throw new Error("No hay lotes con inventario disponible");
}

const movimientosCreados = [];
let cantidadRestante = cantidadSolicitada;

// Procesar cada lote en orden FIFO hasta completar la cantidad solicitada
for (const lote of lotesDisponibles) {
  if (cantidadRestante <= 0) break;

  const existenciaLote = Number(lote.KLExistenciaFin);
  const cantidadADescontar = Math.min(cantidadRestante, existenciaLote);

  // Crear movimiento para este lote específico
  const movimiento = await crearMovimientoPorLote(/* parámetros */);

  movimientosCreados.push(movimiento);
  cantidadRestante -= cantidadADescontar;
}
```

**Ejemplo de Distribución:**

```
Usuario solicita: 200 unidades
Lotes disponibles (ordenados FIFO):
- Lote 1001: 150 unidades (más antiguo)
- Lote 1002: 100 unidades
- Lote 1003: 80 unidades

Resultado:
- Movimiento 1: Lote 1001, Cantidad 150 (usa todo el lote)
- Movimiento 2: Lote 1002, Cantidad 50 (usa parcialmente)
- Total: 200 unidades, 2 movimientos creados
```

#### **Paso 3: Validación de Completitud**

```typescript
// Verificar que se pudo completar toda la cantidad solicitada
if (cantidadRestante > 0) {
  throw new Error(
    `No hay suficiente inventario. Faltante: ${cantidadRestante}`
  );
}

return movimientosCreados;
```

### Función `crearMovimientoPorLote()` - Movimientos Individuales

**Propósito**: Crear un movimiento individual para un lote específico en el proceso FIFO.

#### **Características Especiales:**

```typescript
const nuevoMovimiento = await tx.movkar.create({
  data: {
    MVKardexDetId: kardexDet.KDId,
    MVTipoMovimientoId: tipoMovimientoId,
    MVLote: kardexLote.KLLote, // ¡Lote del SISTEMA, no del usuario!
    MVNroDocumento: nroDocumento, // ¡Documento ORIGINAL del usuario!
    MVCantidad: cantidad, // Cantidad específica para este lote
    MVCostoPrecio: costoPrecio,
    // ... resto de campos
  },
});
```

**Puntos Críticos:**

1. `MVLote = kardexLote.KLLote`: Usa el lote específico encontrado por FIFO
2. `MVNroDocumento = nroDocumento`: Mantiene el documento original del usuario
3. `MVCantidad = cantidad`: Solo la cantidad que se descuenta de este lote específico

#### **Actualización de Inventario por Lote:**

```typescript
// Actualizar KardexDet para este lote específico
await actualizarKardexDet(tx, kardexDet.KDId, 2, cantidad, costoPrecio);

// Actualizar KardexLote específico (usando costo promedio del padre)
const kardexPadre = await tx.kardex.findUnique({
  where: { KId: kardexLote.KLKardexId },
});

await actualizarKardexLote({
  tx,
  kardexLoteId: kardexLote.KLId,
  tipoMovimiento: 2, // Salida
  cantidad: cantidad,
  costoPromedio: Number(kardexPadre?.KCostoPromedio || 0),
  // NO se actualiza fechaMovimiento en salidas
});
```

### Resultado Final de una Salida FIFO

**Ejemplo Completo:**

```typescript
// Usuario solicita:
const salidaData = {
  MVNroDocumento: 67890, // Factura de venta
  MVLote: 999, // Ignorado por el sistema
  MVCantidad: 200, // Cantidad total solicitada
};

// Sistema crea automáticamente:
// Movimiento 1: { MVNroDocumento: 67890, MVLote: 1001, MVCantidad: 150 }
// Movimiento 2: { MVNroDocumento: 67890, MVLote: 1002, MVCantidad: 50 }

// Resultado en base de datos:
// - 2 registros en tabla Movkar
// - Ambos con el mismo MVNroDocumento (67890)
// - Diferentes MVLote (1001, 1002)
// - KardexLote 1001: existencia = 0
// - KardexLote 1002: existencia = 50
// - Kardex padre: existencia total reducida en 200
```

**Beneficios del Diseño:**

- ✅ **Trazabilidad comercial**: Todos los movimientos tienen el mismo `MVNroDocumento`
- ✅ **Trazabilidad técnica**: Cada movimiento muestra el lote específico usado
- ✅ **FIFO automático**: Sistema elige los lotes más antiguos
- ✅ **Optimización**: Si un lote tiene suficiente, solo crea un movimiento
- ✅ **Consistencia**: Inventario siempre balanceado correctamente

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

## Flujos de Datos Detallados

### Flujo Completo de una ENTRADA

#### **Estado Inicial del Sistema:**

```
Kardex (ID: 100):
- KExistenciaFin: 0
- KCostoPromedio: 0

No existen KardexLote ni KardexDet
```

#### **Usuario Registra Entrada:**

```typescript
const entradaCompra = {
  MVTipoMovimientoId: 1, // Tipo "Compra"
  MVNroDocumento: 12345, // Factura de compra
  MVLote: 1001, // Lote del proveedor
  MVProveedorId: 5, // Proveedor ABC
  MVCantidad: 100, // 100 unidades
  MVCostoPrecio: 25.5, // $25.50 por unidad
  MVFecha: "2024-01-15",
  // ... resto de campos
};
```

#### **Proceso Paso a Paso:**

**1. Validaciones Iniciales:**

```typescript
// ✅ Tipo movimiento existe y es entrada (TTipo = 1)
// ✅ Proveedor ID 5 existe y está activo
// ✅ Fecha no es futura
// ✅ Mes no está cerrado
```

**2. Crear/Obtener Jerarquía:**

```sql
-- Kardex ya existe (ID: 100)

-- Crear KardexLote nuevo
INSERT INTO kardex_lote (KLKardexId, KLLote, KLCiudadId, KLFechaUltimaEntrada, ...)
VALUES (100, 1001, 1, '2024-01-15', ...);
-- Resultado: KardexLote ID: 200

-- Crear KardexDet nuevo
INSERT INTO kardex_det (KDKardexLoteId, KDFecha, ...)
VALUES (200, '2024-01-15', ...);
-- Resultado: KardexDet ID: 300
```

**3. Crear Movimiento:**

```sql
INSERT INTO movkar (
  MVKardexDetId, MVTipoMovimientoId, MVLote, MVNroDocumento,
  MVCantidad, MVCostoPrecio, MVProveedorId, ...
) VALUES (
  300, 1, 1001, 12345,
  100, 25.50, 5, ...
);
-- Resultado: Movkar ID: 400
```

**4. Actualizar Jerarquía:**

```sql
-- KardexDet (ID: 300)
UPDATE kardex_det SET
  KDExistenciaFin = 0 + 100 = 100,
  KDEntradas = 0 + 100 = 100,
  KDValorEntradas = 0 + (100 * 25.50) = 2550,
  KDCostoPromedio = 25.50
WHERE KDId = 300;

-- KardexLote (ID: 200)
UPDATE kardex_lote SET
  KLExistenciaFin = 0 + 100 = 100,
  KLEntradas = 0 + 100 = 100,
  KLValorEntradas = 0 + (100 * 25.50) = 2550,
  KLCostoPromedio = 25.50,
  KLFechaUltimaEntrada = '2024-01-15'  -- ¡CRÍTICO para FIFO!
WHERE KLId = 200;

-- Kardex padre (ID: 100)
UPDATE kardex SET
  KExistenciaFin = 0 + 100 = 100,
  KEntradas = 0 + 100 = 100,
  KValorEntradas = 0 + 2550 = 2550,
  KCostoPromedio = 25.50
WHERE KId = 100;
```

#### **Estado Final:**

```
✅ 1 Movimiento creado con lote exacto del usuario (1001)
✅ KLFechaUltimaEntrada actualizada para futuros FIFO
✅ Jerarquía completa sincronizada
✅ Inventario disponible: 100 unidades a $25.50 c/u
```

### Flujo Completo de una SALIDA FIFO

#### **Estado Inicial del Sistema:**

```
Kardex (ID: 100): KExistenciaFin = 250, KCostoPromedio = 24.00

KardexLote disponibles:
- Lote 1001: 100 unidades, KLFechaUltimaEntrada = '2024-01-15'
- Lote 1002: 150 unidades, KLFechaUltimaEntrada = '2024-01-20'
```

#### **Usuario Registra Salida:**

```typescript
const salidaVenta = {
  MVTipoMovimientoId: 2, // Tipo "Venta"
  MVNroDocumento: 67890, // Factura de venta
  MVLote: 999, // ¡IGNORADO por el sistema!
  MVClienteId: 15, // Cliente XYZ
  MVCantidad: 180, // 180 unidades solicitadas
  MVCostoPrecio: 35.0, // Precio de venta
  MVFecha: "2024-01-25",
};
```

#### **Proceso FIFO Paso a Paso:**

**1. Validaciones Iniciales:**

```typescript
// ✅ Tipo movimiento es salida (TTipo = 2)
// ✅ Cliente ID 15 existe y está activo
// ✅ Inventario total: 250 ≥ 180 ✅ SUFICIENTE
```

**2. Búsqueda FIFO:**

```sql
SELECT KLId, KLLote, KLExistenciaFin, KLFechaUltimaEntrada
FROM kardex_lote
WHERE KLKardexId = 100 AND KLExistenciaFin > 0
ORDER BY KLFechaUltimaEntrada ASC;

-- Resultado:
-- Lote 1001: 100 unidades, fecha '2024-01-15' (MÁS ANTIGUO)
-- Lote 1002: 150 unidades, fecha '2024-01-20'
```

**3. Distribución Inteligente:**

```
Cantidad solicitada: 180
Lote 1001 (más antiguo): 100 unidades
- Puede aportar: min(180, 100) = 100 unidades
- Cantidad restante: 180 - 100 = 80

Lote 1002 (siguiente): 150 unidades
- Puede aportar: min(80, 150) = 80 unidades
- Cantidad restante: 80 - 80 = 0 ✅ COMPLETO
```

**4. Crear Movimientos Múltiples:**

**Movimiento 1 (Lote 1001):**

```sql
-- Crear KardexDet para lote 1001 en fecha 2024-01-25
INSERT INTO kardex_det (KDKardexLoteId, KDFecha, ...) VALUES (200, '2024-01-25', ...);

-- Crear Movimiento 1
INSERT INTO movkar (
  MVKardexDetId, MVTipoMovimientoId,
  MVLote, MVNroDocumento,           -- ¡Nota los valores!
  MVCantidad, MVClienteId, ...
) VALUES (
  301, 2,
  1001, 67890,                      -- Lote del SISTEMA, Doc del USUARIO
  100, 15, ...
);
```

**Movimiento 2 (Lote 1002):**

```sql
-- Crear KardexDet para lote 1002 en fecha 2024-01-25
INSERT INTO kardex_det (KDKardexLoteId, KDFecha, ...) VALUES (201, '2024-01-25', ...);

-- Crear Movimiento 2
INSERT INTO movkar (
  MVKardexDetId, MVTipoMovimientoId,
  MVLote, MVNroDocumento,           -- ¡Mismo documento!
  MVCantidad, MVClienteId, ...
) VALUES (
  302, 2,
  1002, 67890,                      -- Lote DIFERENTE, Doc IGUAL
  80, 15, ...
);
```

**5. Actualizar Inventarios:**

```sql
-- KardexLote 1001 (queda en 0)
UPDATE kardex_lote SET
  KLExistenciaFin = 100 - 100 = 0,
  KLSalidas = 0 + 100 = 100,
  KLValorSalidas = 0 + (100 * 24.00) = 2400
WHERE KLId = 200;

-- KardexLote 1002 (queda en 70)
UPDATE kardex_lote SET
  KLExistenciaFin = 150 - 80 = 70,
  KLSalidas = 0 + 80 = 80,
  KLValorSalidas = 0 + (80 * 24.00) = 1920
WHERE KLId = 201;

-- Kardex padre (consolidado)
UPDATE kardex SET
  KExistenciaFin = 250 - 180 = 70,
  KSalidas = 0 + 180 = 180,
  KValorSalidas = 0 + (180 * 24.00) = 4320
WHERE KId = 100;
```

#### **Estado Final:**

```
✅ 2 Movimientos creados automáticamente
✅ Ambos con MVNroDocumento = 67890 (trazabilidad comercial)
✅ MVLote diferentes: 1001 y 1002 (trazabilidad técnica)
✅ Lote 1001: agotado (0 unidades)
✅ Lote 1002: 70 unidades restantes
✅ Inventario total: 70 unidades
✅ FIFO respetado: lote más antiguo usado primero
```

---

## Casos de Uso Prácticos

### Caso 1: Entrada Simple - Un Solo Lote

**Escenario**: Compra de aceite, lote específico del proveedor.

```typescript
const entrada = {
  MVTipoMovimientoId: 1,
  MVNroDocumento: 12345, // Factura de compra
  MVLote: 1001, // Lote del proveedor
  MVProveedorId: 5,
  MVCantidad: 100,
  MVCostoPrecio: 25.5,
  MVFecha: new Date("2024-01-15"),
};

// Resultado:
// ✅ 1 movimiento: MVLote=1001, MVNroDocumento=12345
// ✅ KardexLote 1001 creado con 100 unidades
// ✅ KLFechaUltimaEntrada = '2024-01-15'
```

### Caso 2: Salida Simple - Un Solo Lote Suficiente

**Escenario**: Venta que puede completarse con un solo lote.

```typescript
// Estado: Lote 1001 tiene 100 unidades
const salida = {
  MVTipoMovimientoId: 2,
  MVNroDocumento: 67890, // Factura de venta
  MVLote: 999, // Ignorado por FIFO
  MVClienteId: 15,
  MVCantidad: 80, // Menor que las 100 disponibles
  MVCostoPrecio: 35.0,
  MVFecha: new Date("2024-01-25"),
};

// Resultado:
// ✅ 1 movimiento: MVLote=1001, MVNroDocumento=67890
// ✅ KardexLote 1001 queda con 20 unidades
// ✅ Optimización: no necesita múltiples lotes
```

### Caso 3: Salida FIFO - Múltiples Lotes

**Escenario**: Venta que requiere múltiples lotes para completarse.

```typescript
// Estado inicial:
// - Lote 1001: 50 unidades (más antiguo)
// - Lote 1002: 100 unidades
// - Lote 1003: 75 unidades

const salidaGrande = {
  MVTipoMovimientoId: 2,
  MVNroDocumento: 88888,
  MVClienteId: 20,
  MVCantidad: 200, // Requiere múltiples lotes
  MVCostoPrecio: 40.0,
};

// Resultado automático:
// ✅ Movimiento 1: MVLote=1001, MVCantidad=50, MVNroDocumento=88888
// ✅ Movimiento 2: MVLote=1002, MVCantidad=100, MVNroDocumento=88888
// ✅ Movimiento 3: MVLote=1003, MVCantidad=50, MVNroDocumento=88888
// ✅ Total: 3 movimientos, mismo documento, lotes diferentes
```

### Caso 4: Error de Inventario Insuficiente

**Escenario**: Intento de venta sin suficiente inventario.

```typescript
// Estado: Solo 150 unidades disponibles en total
const salidaExcesiva = {
  MVTipoMovimientoId: 2,
  MVNroDocumento: 99999,
  MVClienteId: 25,
  MVCantidad: 300, // Más de las 150 disponibles
  MVCostoPrecio: 45.0,
};

// Resultado:
// ❌ Error: "No hay existencias suficientes en inventario total"
// ❌ Ningún movimiento creado
// ❌ Inventario sin cambios
```

### Caso 5: Entrada a Lote Existente

**Escenario**: Nueva compra al mismo lote que ya tiene inventario.

```typescript
// Estado: Lote 1001 ya tiene 50 unidades a $25.00
const entradaAdicional = {
  MVTipoMovimientoId: 1,
  MVNroDocumento: 54321,
  MVLote: 1001, // Mismo lote existente
  MVProveedorId: 5,
  MVCantidad: 75, // Cantidad adicional
  MVCostoPrecio: 26.0, // Precio diferente
};

// Resultado:
// ✅ 1 movimiento: MVLote=1001, MVNroDocumento=54321
// ✅ KardexLote 1001: 50 + 75 = 125 unidades
// ✅ Costo promedio recalculado: ((50*25.00) + (75*26.00)) / 125 = $25.60
// ✅ KLFechaUltimaEntrada actualizada a fecha nueva
```

---

## Manejo de Errores

### Tipos de Errores Específicos de la Nueva Implementación

#### 1. Errores de Validación de Entrada (400)

```typescript
// Error de campos requeridos
{
  "error": "El número de documento es requerido.",
  "field": "MVNroDocumento",
  "code": "VALIDATION_ERROR"
}

// Error de formato
{
  "error": "La cantidad debe ser mayor a 0.",
  "field": "MVCantidad",
  "value": -5,
  "code": "VALIDATION_ERROR"
}

// Error de fecha futura
{
  "error": "La fecha no puede ser futura.",
  "field": "MVFecha",
  "providedDate": "2025-12-31",
  "code": "VALIDATION_ERROR"
}
```

#### 2. Errores de Validación de Negocio (422)

**Para Entradas:**

```typescript
// Proveedor requerido
{
  "error": "Requiere proveedor para este tipo de movimiento",
  "tipoMovimiento": "ENTRADA",
  "code": "MISSING_PROVIDER"
}

// Proveedor no existe
{
  "error": "Proveedor no registrado",
  "providerId": 999,
  "code": "INVALID_PROVIDER"
}
```

**Para Salidas:**

```typescript
// Cliente requerido
{
  "error": "Requiere cliente para este tipo de movimiento",
  "tipoMovimiento": "SALIDA",
  "code": "MISSING_CLIENT"
}

// Inventario total insuficiente
{
  "error": "No hay existencias suficientes en inventario total",
  "availableTotal": 150,
  "requestedAmount": 200,
  "shortfall": 50,
  "code": "INSUFFICIENT_TOTAL_STOCK"
}

// Sin lotes disponibles
{
  "error": "No hay lotes con inventario disponible",
  "kardexId": 100,
  "productDescription": "Aceite de cocina",
  "code": "NO_AVAILABLE_BATCHES"
}
```

#### 3. Errores Específicos de FIFO (422)

```typescript
// Inventario insuficiente después de distribución FIFO
{
  "error": "No hay suficiente inventario. Faltante: 25",
  "requestedAmount": 200,
  "availableAmount": 175,
  "shortfall": 25,
  "availableBatches": [
    { "lote": 1001, "cantidad": 100 },
    { "lote": 1002, "cantidad": 75 }
  ],
  "code": "FIFO_INSUFFICIENT_STOCK"
}

// Error en distribución FIFO (caso raro)
{
  "error": "Error en proceso FIFO: lote sin inventario detectado",
  "loteId": 1001,
  "expectedStock": 50,
  "actualStock": 0,
  "code": "FIFO_INCONSISTENCY"
}
```

#### 4. Errores de Sistema y Base de Datos (500)

```typescript
// Error de transacción
{
  "error": "Error en transacción de base de datos",
  "details": "Timeout en actualización de kardex",
  "code": "TRANSACTION_ERROR"
}

// Error de secuencias
{
  "error": "Error generando secuencia única",
  "sequenceType": "MVOrgSecuencia",
  "organizacionId": "org-123",
  "code": "SEQUENCE_ERROR"
}

// Error de concurrencia
{
  "error": "Conflicto de concurrencia detectado",
  "resource": "KardexLote",
  "resourceId": 200,
  "code": "CONCURRENCY_ERROR"
}
```

### Estrategias de Manejo por Función

#### **En `procesarEntrada()`:**

```typescript
try {
  // ... lógica de entrada
} catch (error) {
  if (error.message.includes("Proveedor no registrado")) {
    throw new ValidationError("INVALID_PROVIDER", error.message, {
      providerId,
    });
  }

  if (error.message.includes("Kardex lote no encontrado")) {
    throw new SystemError("KARDEX_INCONSISTENCY", error.message);
  }

  throw error; // Re-throw errores no manejados
}
```

#### **En `procesarSalidaFIFO()`:**

```typescript
try {
  const lotesDisponibles = await buscarLotesConInventario(tx, kardexId);

  if (lotesDisponibles.length === 0) {
    throw new BusinessError(
      "NO_AVAILABLE_BATCHES",
      "No hay lotes con inventario disponible",
      {
        kardexId,
        productDescription: await getProductDescription(kardexId),
      }
    );
  }

  // ... resto de lógica FIFO
} catch (error) {
  if (error.code === "NO_AVAILABLE_BATCHES") {
    throw error; // Re-throw errores de negocio
  }

  // Log error para debugging
  console.error("Error en FIFO:", { kardexId, cantidadSolicitada, error });
  throw new SystemError(
    "FIFO_PROCESSING_ERROR",
    "Error interno en proceso FIFO"
  );
}
```

### Manejo de Errores en el Frontend

#### **Errores Recuperables (Usuario puede corregir):**

```typescript
// Mostrar mensaje específico con opción de corrección
if (error.code === "INSUFFICIENT_TOTAL_STOCK") {
  showError(
    `Solo hay ${error.availableTotal} unidades disponibles. Solicitaste ${error.requestedAmount}.`
  );
  // Sugerir cantidad máxima disponible
  suggestMaxQuantity(error.availableTotal);
}

if (error.code === "MISSING_PROVIDER") {
  showError("Debes seleccionar un proveedor para entradas de inventario.");
  highlightField("MVProveedorId");
}
```

#### **Errores Informativos (Mostrar detalles FIFO):**

```typescript
if (error.code === "FIFO_INSUFFICIENT_STOCK") {
  showDetailedError(
    `Inventario insuficiente. Disponible por lotes:`,
    error.availableBatches.map((b) => `Lote ${b.lote}: ${b.cantidad} unidades`),
    `Total disponible: ${error.availableAmount}, Solicitado: ${error.requestedAmount}`
  );
}
```

#### **Errores de Sistema (Contactar soporte):**

```typescript
if (error.code === "FIFO_INCONSISTENCY" || error.code === "TRANSACTION_ERROR") {
  showSystemError(
    "Error interno del sistema. Por favor contacta soporte técnico.",
    { errorCode: error.code, timestamp: new Date().toISOString() }
  );
}
```

### Logging y Monitoreo

```typescript
// Log estructurado para análisis
const logMovimientoError = (error: any, context: any) => {
  logger.error("MovimientoKardex Error", {
    errorCode: error.code,
    errorMessage: error.message,
    organizacionId: context.organizacionId,
    tipoMovimiento: context.tipoMovimiento,
    cantidad: context.cantidad,
    timestamp: new Date().toISOString(),
    stackTrace: error.stack,
  });
};

// Métricas para alertas
if (error.code === "FIFO_INSUFFICIENT_STOCK") {
  metrics.increment("kardex.fifo.insufficient_stock");
}

if (error.code === "CONCURRENCY_ERROR") {
  metrics.increment("kardex.concurrency.conflicts");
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
