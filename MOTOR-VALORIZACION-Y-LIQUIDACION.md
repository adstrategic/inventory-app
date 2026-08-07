# CIMA ERP

## Especificación Funcional — Implementación Actual

### Motor de Valorización Diferida de Inventarios y Liquidación de Lotes

**Versión:** 1.0
**Estado:** Implementado y en operación
**Alcance:** Backend — módulos de Kardex/Movkar, Órdenes de Compra, Packing List, Facturas por Pagar, Cierre de Período y Liquidación.

---

> **Propósito de este documento**
>
> Este documento describe **cómo funciona hoy** el motor de valorización de inventarios y liquidación de lotes ya desarrollado en CIMA ERP. Sigue deliberadamente la misma estructura que la *Propuesta Funcional — Motor de Liquidación Dinámica de Lotes* para que ambos documentos puedan compararse sección por sección.
>
> No es una propuesta: es la especificación del comportamiento existente. La [Sección 11](#11-brechas-conocidas-y-hoja-de-ruta) documenta con transparencia lo que aún **no** está implementado, para que el equipo tenga el panorama completo.

---

## 1. Objetivo

El sistema implementa un mecanismo de valorización de inventarios que mantiene la continuidad de la operación logística y comercial aun cuando la información económica de una compra o importación no está disponible al momento de la recepción física.

El modelo actualmente permite:

- **Registrar ingresos al inventario desde la recepción física**, usando el Packing List como documento fuente, sin necesidad de la factura del proveedor.
- **Realizar ventas inmediatamente después de la recepción**, sin ninguna restricción sobre mercancía aún no costeada.
- **Recalcular automáticamente el costo definitivo** de cada recepción cuando llega su factura de compra, sin importar el orden de llegada de las facturas.
- **Actualizar en cascada** la valorización de inventarios, los costos de venta ya registrados, las órdenes de despacho, las facturas de venta y todos los indicadores derivados.
- **Aislar la incertidumbre**: la mercancía pendiente de costear no contamina el costo promedio del inventario que sí está costeado.
- **Calcular la rentabilidad real de cada lote** en cualquier momento, integrando compras, gastos de importación, pérdidas y ventas.

El objetivo de diseño que gobierna todo el motor es: **ningún dato provisional debe corromper permanentemente la contabilidad de inventario, y ninguna corrección debe requerir intervención manual.**

---

## 2. Problema que Resuelve

En las operaciones de importación y compras locales de la empresa es habitual que:

- La mercancía llegue antes que la factura del proveedor.
- Una misma Orden de Compra genere **varios Packing List** (embarques parciales).
- Las facturas lleguen en un orden distinto al de los Packing List.
- La mercancía se venda antes de conocerse su costo definitivo.
- Los gastos de importación (flete, aduana, agente, bodegaje) se facturen semanas después de la mercancía.

Un ERP tradicional obliga a detener la venta, impedir el registro, o capturar costos incorrectos que luego nadie corrige.

**La solución implementada** desacopla tres eventos que tradicionalmente están acoplados:

| Evento | Documento fuente | Efecto en inventario |
|---|---|---|
| Recepción física | Packing List | Sube existencia. **No** afecta el costo promedio. |
| Venta | Orden de Despacho / Factura | Baja existencia. Costo de venta **diferido** si el lote no está costeado. |
| Costeo | Factura por Pagar | **No** mueve existencia. Fija el costo y recalcula todo el período. |

Cada evento se registra cuando ocurre en la realidad. El sistema reconcilia los tres automáticamente.

---

## 3. Principios Funcionales Implementados

### 3.1 El lote es la unidad de trazabilidad; el promedio ponderado se calcula por producto y almacén

Todo movimiento de inventario está asociado a un lote. **El lote de CIMA es el número de la Orden de Compra MAIN**, y el documento de lote es el número del Packing List. Esta pareja `(lote, documento)` identifica cada recepción de forma única y permite recostearla individualmente.

Es importante que el equipo entienda la distinción:

- El **lote** sirve para trazabilidad, liquidación y rentabilidad por importación.
- El **costo promedio ponderado** se calcula al nivel `(producto, almacén, período)`, que es el estándar contable de promedio móvil.

Esto no es una limitación sino una decisión deliberada: bajo promedio ponderado móvil, el costo de una salida depende de **todas** las entradas costeadas del producto, no solo del lote del que sale físicamente la mercancía. Un modelo que tratara cada lote como pool de costo independiente sería identificación específica, un método distinto.

### 3.2 La recepción física no depende de la factura

El Packing List es el único documento requerido para ingresar inventario. La Orden de Compra debe estar en estado `ISSUED`; no se requiere ninguna factura.

Cada línea de Packing List genera un movimiento de entrada marcado con la bandera **`MVEsCostoTemporalCero`** y costo cero. Ese movimiento sube la existencia física y queda registrado como "pendiente de costear".

**Se permite la sobre-recepción**: el Packing List registra lo que físicamente llegó, aunque exceda lo pedido en la OC.

### 3.3 La operación comercial nunca se detiene

Los lotes sin costear participan normalmente en la selección FIFO de salida. No existe ninguna validación que impida despachar o facturar mercancía pendiente de costeo.

Cuando una salida consume un lote sin costear, el movimiento se graba con **costo de venta cero (diferido)**. No es un costo real: es un marcador de "pendiente de determinar". Cuando llegue la factura, el recálculo le asignará su costo definitivo de forma retroactiva.

### 3.4 La liquidación puede ejecutarse en cualquier momento

La liquidación de un lote es un **cálculo derivado en tiempo real**, no un proceso que se "ejecuta" y persiste resultados. Consultarla nunca falla, nunca bloquea y nunca deja el sistema en un estado intermedio.

Esto significa que la liquidación **siempre refleja la información disponible en ese instante**, sin necesidad de re-ejecutarla cuando llegan nuevos documentos.

### 3.5 El costo definitivo siempre prevalece sobre el provisional

Cuando llega la información económica, el sistema no "parchea" el costo: **reproduce cronológicamente todo el período completo del producto** y reescribe cada valor derivado. El resultado es idéntico al que se habría obtenido si la factura hubiera llegado antes que la mercancía.

### 3.6 Principio adicional: aislamiento del pool costeado

Este principio no aparece en la propuesta externa y es una de las fortalezas del motor actual.

El costo promedio se calcula sobre la **existencia costeada**, definida como:

```
existencia_costeada = existencia_total − unidades en lotes con entradas pendientes de costear
```

**Consecuencia:** una recepción de 10.000 unidades a costo cero **no diluye** el costo promedio del inventario existente. Sin este aislamiento, cada recepción sin factura destruiría temporalmente la valorización de todo el producto y el costo de venta de todas las ventas del mes.

Un lote se considera "no costeado" mientras tenga cualquier entrada con `MVEsCostoTemporalCero = true`, **incluso si ya se vendió por completo**. Esto garantiza que sus salidas permanezcan diferidas hasta que llegue la factura.

---

## 4. Modelo de Liquidación Implementado

La liquidación de un lote se puede consultar tantas veces como sea necesario. Es de **solo lectura**: no persiste resultados, no cambia estados y no dispara recálculos.

Se liquidan únicamente **Órdenes de Compra de tipo MAIN**. Las OC de tipo `SECONDARY` cuelgan de una MAIN y representan los servicios asociados a esa importación (flete, agente aduanal, bodegaje).

### 4.1 Estructura de una liquidación

Toda liquidación devuelve:

| Bloque | Contenido |
|---|---|
| **Encabezado** | Proveedor, número de OC, fecha de arribo (primera recepción), cajas pedidas, cajas por llegar, cajas en existencia |
| **Costo de inventario** | Facturas por pagar de la OC MAIN, netas de notas crédito/débito |
| **Gastos** | Todas las líneas de facturas registradas en las OC SECONDARY + pérdidas por calidad del lote |
| **Ventas** | Todas las facturas de venta que contienen el lote, agrupadas por número de factura |
| **Resultado** | Total ventas − (costo de inventario + gastos) |

### 4.2 Indicadores de completitud

En lugar de un estado explícito `Temporal` / `Definitiva`, la liquidación expone **indicadores objetivos** que permiten a quien la lee determinar su grado de completitud:

- **`boxesLeftToArrive`** — cajas aún esperadas: `max(0, Σ pedido − Σ recibido)`. Si es mayor que cero, faltan Packing List por recibir.
- **`boxesLeft`** — cajas aún en existencia del lote. Si es cero, el lote se vendió completo.
- **Estado de cada Packing List** — `PENDING_COST` (recibido, sin factura) o `COSTED` (facturado y recosteado).

Un lote está económicamente completo cuando `boxesLeftToArrive = 0` y todos sus Packing List están en `COSTED`.

### 4.3 Notas de liquidación

El sistema permite adjuntar notas de texto libre a la liquidación, **habilitadas únicamente cuando el lote está totalmente liquidado** (`boxesLeft = 0`). Es el único elemento persistente del módulo y funciona como constancia de cierre del lote.

---

## 5. Determinación del Costo Durante el Período Provisional

Durante la ventana entre la recepción física y la llegada de la factura, el sistema aplica el siguiente criterio:

### 5.1 Entradas pendientes de costear

Se registran con **costo cero** y quedan **excluidas del pool costeado** (ver 3.6). No participan en el cálculo del costo promedio del producto.

### 5.2 Salidas desde lotes pendientes de costear

Se registran con **costo de venta cero (diferido)** y **no consumen valor del pool costeado**. El sistema no descuenta valor que aún no conoce.

### 5.3 Fundamento del criterio

El diseño actual privilegia la **integridad del costo promedio** sobre la inmediatez del indicador de margen:

- **Ventaja:** el costo promedio del producto y el costo de venta de todas las demás ventas permanecen exactos en todo momento. No hay contaminación cruzada.
- **Contrapartida:** durante la ventana sin factura, las ventas del lote afectado muestran margen bruto inflado, porque su costo aún no se ha determinado.

> **Nota para el equipo:** la propuesta externa plantea usar un costo provisional (último promedio conocido, o precio de la OC para productos nuevos) en lugar de cero. Es una mejora válida y está registrada en la [Sección 11](#11-brechas-conocidas-y-hoja-de-ruta) como la brecha prioritaria. La arquitectura actual la soporta sin rediseño: solo cambia el valor con el que se siembra la entrada, y el motor de recálculo ya existente corrige la diferencia cuando llega la factura.

### 5.4 Valores de referencia disponibles

Ambos insumos que requeriría un costo provisional ya están accesibles en el sistema:

- **Último costo promedio del producto** — `Kardex.KCostoPromedio` por `(producto, almacén, período)`.
- **Precio negociado** — valor unitario de la línea de la Orden de Compra.

---

## 6. Proceso de Consulta de Liquidación

Al consultar la liquidación de una OC MAIN, el sistema ejecuta:

**Paso 1 — Validar tipo de orden.**
Solo las órdenes MAIN son liquidables. Una OC SECONDARY no se liquida: sus costos se consolidan en la MAIN de la que depende.

**Paso 2 — Validar cantidades solicitadas.**
Suma de las cantidades pedidas en las líneas de la Orden de Compra (`totalBoxes`).

**Paso 3 — Validar cantidades recibidas.**
Suma de las cantidades de todos los Packing List de la orden. La diferencia contra lo pedido produce `boxesLeftToArrive`, con piso en cero (la sobre-recepción no genera negativos).

**Paso 4 — Determinar existencia física del lote.**
Se recorren todas las filas de `KardexLote` del lote, en todos los productos, almacenes y documentos. Como el kardex está particionado por período, se toma **la fila del período más reciente de cada línea de lote**. Las líneas que se vendieron por completo dejan de arrastrarse y simplemente aportan cero.

**Paso 5 — Valorizar el costo de inventario.**
Se recorren las facturas por pagar asociadas a la OC MAIN, excluyendo las anuladas (`VOIDED`). Para cada una:

```
costo = valor neto de la factura − notas crédito + notas débito
```

Los **pagos se excluyen deliberadamente**: un pago mueve el saldo con el proveedor, no el costo de la mercancía.

**Paso 6 — Recorrer Cuentas por Pagar para identificar gastos.**
Se buscan todas las OC SECONDARY que cuelgan de la MAIN, y de ellas todas sus facturas activas. **Cada línea de factura se lista como un gasto individual** con su descripción, lo que permite ver el desglose completo (flete marítimo, THC, agente, almacenaje, etc.).

Las notas crédito y débito de estas facturas se agregan como renglones firmados propios, no se funden dentro de las líneas, para preservar la auditabilidad.

**Paso 7 — Incorporar pérdidas por calidad.**
Los movimientos de inventario del lote con propósito `PERDIDA_CALIDAD` se valorizan a `costo promedio × cantidad` y se suman a los gastos. Representan mercancía que ya no puede venderse: es un costo real del lote.

**Paso 8 — Recorrer la facturación de ventas.**
Se extraen todas las líneas de factura de venta cuyo lote corresponde al número de la OC, excluyendo facturas anuladas, y se agrupan por número de factura.

Las devoluciones se registran como líneas negativas sobre la misma factura, por lo que la suma por factura **ya neutraliza los reintegros** automáticamente.

**Paso 9 — Calcular el resultado.**

```
Total Gastos    = Costo de Inventario + Gastos (secundarias + pérdidas)
Utilidad Bruta  = Total Ventas − Total Gastos
```

Todos los importes se redondean a dos decimales en cada agregación.

---

## 7. Proceso de Costeo Definitivo

Este es el núcleo del motor y donde la implementación actual es más robusta.

### 7.1 Disparador

El costeo definitivo se dispara **al registrar una Factura por Pagar** contra uno o más Packing List. Todo ocurre dentro de una **única transacción de base de datos**: o se aplica completo, o no se aplica nada.

### 7.2 Secuencia de ejecución

**Fase 1 — Persistir el costo fuente.**
Para cada línea de la factura, se localiza el movimiento de entrada del Packing List correspondiente y se le escribe el valor unitario facturado, limpiando la bandera `MVEsCostoTemporalCero`. En esta fase **no se recalcula nada todavía**.

**Fase 2 — Replay cronológico del período.**
Una vez persistidos todos los costos fuente, se ejecuta **un único replay por cada `(producto, almacén)` afectado**. Este es el mecanismo clave.

El replay:

1. Determina la **semilla de apertura**: unidades de la existencia inicial del período, valorizadas al costo promedio congelado del período anterior cerrado (0/0 si es el primer mes del producto).
2. Identifica los lotes que **aún** tienen entradas pendientes de costear, para mantenerlos excluidos del pool.
3. Recorre **todos** los movimientos del período en orden cronológico estricto (fecha, luego secuencial).
4. Por cada **entrada** costeada: incorpora `cantidad × costo unitario` al pool, recalcula el promedio y lo estampa en el movimiento.
5. Por cada **salida** de lote costeado: aplica el promedio vigente en ese instante como costo de venta, y descuenta valor y unidades del pool.
6. Por cada **salida** de lote aún no costeado: mantiene el costo en cero y no toca el pool.

**Fase 3 — Propagación en cascada.**
El replay reescribe, para todo el período:

| Destino | Campos actualizados |
|---|---|
| `Movkar` (movimientos) | Costo de salida, costo último |
| `KardexDet` (detalle) | Valor entradas, valor salidas, costo promedio |
| `KardexLote` (lote) | Valores, costo promedio, costo último, valorización de existencia |
| `Kardex` (producto/almacén) | Valores del período, costo promedio final, costo último, valorización |
| `DispatchOrderU` | Costo promedio de la línea de despacho |
| `Facturau` | **Costo promedio de la línea de factura de venta** |

La última fila es la que hace que **la rentabilidad ya reportada se corrija sola**: las facturas de venta emitidas semanas antes quedan con su costo real, y todo indicador que lea de ahí se actualiza sin intervención.

### 7.3 Por qué replay completo en lugar de ajuste incremental

Esta es la decisión de diseño más importante del motor y conviene que el equipo la comprenda:

Bajo promedio ponderado móvil, cambiar el costo de una entrada altera el promedio del producto **a partir de ese instante**. Todas las salidas posteriores — incluidas las de **otros lotes** — quedan mal costeadas. Un ajuste que solo tocara "las salidas del lote" produciría cifras incorrectas.

El replay cronológico completo garantiza tres propiedades:

- **Independencia del orden de llegada.** Si tres facturas llegan en cualquier orden, el resultado final es idéntico. No hay ordenamiento privilegiado.
- **Idempotencia.** Ejecutar el replay dos veces produce el mismo resultado. No hay acumulación de errores.
- **Convergencia.** El estado final es exactamente el que se habría obtenido registrando todo en orden perfecto desde el principio.

### 7.4 Cobertura de pruebas

La lógica del pool costeado está cubierta por pruebas automatizadas que replican el algoritmo de forma pura y verifican escenarios de entradas sin costear, ventas diferidas y recosteo posterior.

---

## 8. Integración con el Cierre de Período

### 8.1 Qué es el cierre en CIMA hoy

Es importante precisar el alcance: **el cierre implementado es un cierre de inventario, no un cierre contable.** El sistema no cuenta actualmente con módulo de contabilidad general ni libro mayor.

El cierre de mes:

1. Verifica que el período no esté ya cerrado.
2. Ejecuta la validación previa (ver 8.2).
3. En una transacción única, crea las filas de `Kardex` y `KardexLote` del período siguiente, arrastrando la existencia final como existencia inicial y congelando los costos promedio y último.
4. Registra el `PeriodoCierre` con mes, año, fecha y usuario responsable.

Los lotes con existencia cero **no se arrastran**: dejan de ocupar espacio y de aparecer en los recorridos del período nuevo.

### 8.2 Validación previa al cierre

Actualmente el sistema **bloquea el cierre** si encuentra entradas del período con costo cero, ya sea por la bandera `MVEsCostoTemporalCero` o por costo de inventario en cero. Devuelve el listado de hasta 50 movimientos pendientes con su producto y documento, para que el usuario los resuelva.

Los ajustes de inventario están exceptuados: por definición tienen costo cero.

**Racional del diseño:** garantiza que ningún período se cierre con valorización incompleta, y que el costo promedio congelado que sirve de semilla al período siguiente sea siempre un valor real.

**Contrapartida operativa:** si al final del mes falta una factura de compra, el cierre no puede ejecutarse hasta que llegue.

### 8.3 Bloqueo de períodos cerrados

Una vez cerrado un período, no se admiten movimientos ni recosteos sobre él. Cualquier intento devuelve un error explícito indicando el período bloqueado.

> **Nota para el equipo:** las Secciones 8.2 y 8.3 son el punto donde la propuesta externa difiere más del sistema actual, y donde su crítica es más pertinente. Ver [Sección 11](#11-brechas-conocidas-y-hoja-de-ruta).

---

## 9. Beneficios Obtenidos

Con el modelo actualmente implementado:

- **Continuidad total de la operación logística.** La recepción nunca espera a la factura.
- **Continuidad total de la operación comercial.** La venta nunca espera al costeo. No existe ninguna restricción sobre mercancía sin costear.
- **Integridad del costo promedio garantizada.** El aislamiento del pool costeado impide que la mercancía sin factura contamine la valorización del resto del inventario — algo que un modelo de costo provisional sin aislamiento no consigue.
- **Costeo definitivo automático.** Cero intervención manual: llega la factura, se recalcula todo el período.
- **Independencia del orden de llegada de facturas.** El replay converge al mismo resultado sea cual sea la secuencia.
- **Corrección retroactiva de la rentabilidad.** Las facturas de venta ya emitidas reciben su costo real automáticamente.
- **Trazabilidad completa por lote.** Desde la Orden de Compra hasta la línea de factura de venta, pasando por Packing List, entrada de kardex, lote, salida y despacho.
- **Rentabilidad real por lote de importación**, incluyendo gastos de nacionalización y pérdidas por calidad.
- **Atomicidad transaccional.** Ninguna operación puede dejar el inventario en estado inconsistente.
- **Aislamiento multiempresa.** Toda consulta y todo movimiento está delimitado por organización.

---

## 10. Reglas de Negocio Implementadas

| ID | Regla | Estado | Implementación |
|---|---|---|---|
| **RN-001** | Todo ingreso al inventario se asocia a un lote | ✅ Implementada | Lote = número de OC MAIN; documento = número de Packing List |
| **RN-002** | Toda salida conserva la trazabilidad del lote de origen | ✅ Implementada | Lote y documento de lote viajan en el movimiento, la orden de despacho y la línea de factura |
| **RN-003** | La liquidación puede ejecutarse en cualquier momento | ✅ Implementada | Cálculo derivado de solo lectura; siempre disponible |
| **RN-004** | El sistema informa el grado de completitud de la liquidación | ✅ Implementada (variante) | Vía indicadores objetivos (`boxesLeftToArrive`, `boxesLeft`, estado de Packing List) en lugar de un estado explícito Temporal/Definitiva |
| **RN-005** | Las recepciones sin factura no alteran el costo promedio | ✅ Implementada | Entrada a costo cero + exclusión del pool costeado |
| **RN-006** | El costeo definitivo recalcula automáticamente todos los movimientos afectados | ✅ Implementada (superada) | Replay cronológico del período completo del producto, no solo del lote — matemáticamente correcto bajo promedio móvil |
| **RN-007** | Dashboards, reportes e indicadores usan siempre la última valorización | ✅ Implementada | El replay propaga a `Facturau` y `DispatchOrderU`, fuentes de los indicadores de rentabilidad |
| **RN-008** | La recepción y la venta nunca se bloquean por facturas pendientes | ✅ Implementada | Sin validaciones de costeo en Packing List, despacho ni facturación |
| **RN-009** | El registro de una factura por pagar es atómico | ✅ Implementada | Creación, recosteo y replay en una sola transacción |
| **RN-010** | El costo promedio congelado al cierre sirve de semilla al período siguiente | ✅ Implementada | Semilla de apertura del replay = costo promedio del período anterior cerrado |
| **RN-011** | Los pagos a proveedores no afectan el costo del lote | ✅ Implementada | Solo notas crédito/débito ajustan el costo; los pagos mueven saldo |
| **RN-012** | Las facturas y órdenes anuladas se excluyen de toda valorización | ✅ Implementada | Filtro por estado `VOIDED` en costos, gastos y ventas |
| **RN-013** | La sobre-recepción es válida y no genera cantidades negativas | ✅ Implementada | El Packing List registra lo físicamente recibido; el pendiente por llegar tiene piso en cero |
| **RN-014** | Las pérdidas por calidad se imputan como costo del lote | ✅ Implementada | Valorizadas a costo promedio e incorporadas a los gastos de la liquidación |
| **RN-015** | El cierre mensual exige valorización completa del período | ⚠️ Implementada — en revisión | Bloquea si hay entradas a costo cero. Ver Sección 11 |
| **RN-016** | Los períodos cerrados no admiten movimientos ni recosteos | ⚠️ Implementada — en revisión | Ver Sección 11 |

---

## 11. Brechas Conocidas y Hoja de Ruta

Esta sección documenta con transparencia lo que el motor actual **no** hace, ordenado por relación valor/esfuerzo. Corresponde a los puntos válidos que plantea la propuesta externa.

### 11.1 Costo provisional en lugar de costo cero — **Prioridad alta**

**Situación actual:** las ventas desde lotes sin costear se registran con costo de venta cero, por lo que muestran margen bruto del 100% hasta que llega la factura.

**Mejora propuesta:** sembrar la entrada con un costo provisional — último costo promedio del producto, o precio unitario de la Orden de Compra si el producto es nuevo — conservando la bandera de "pendiente de costear" como marcador de seguimiento.

**Viabilidad:** alta. Ambos insumos ya existen (5.4) y el replay ya corrige la diferencia cuando llega la factura. No requiere rediseño.

**Decisión pendiente de definir:** si la entrada provisional **ingresa al pool costeado** (indicadores realistas de inmediato; el replay corrige después) o **permanece fuera del pool pero estampa un costo provisional en las salidas** (valorización más conservadora, pero el valor de salidas deja de cuadrar con el pool). *Recomendación técnica: la primera opción.*

### 11.2 Cierre de mes no bloqueante — **Prioridad alta**

**Situación actual:** el cierre se bloquea si hay entradas sin costear (8.2).

**Mejora propuesta:** convertir la validación en **advertencia**: mostrar las entradas pendientes, permitir cerrar y dejar registrado el conjunto de movimientos pendientes asociados a ese cierre.

**Dependencia:** debe implementarse **después** de 11.1. Con costo provisional, cerrar deja de significar "cerrar con valorización vacía" y pasa a significar "cerrar con la mejor estimación disponible".

### 11.3 Ajuste de valorización posterior al cierre — **Prioridad media**

**Situación actual:** si la factura llega después del cierre del período de la venta, el recosteo se rechaza (8.3). No existe mecanismo alternativo.

**Mejora propuesta:** no reabrir el período cerrado. Calcular la diferencia entre el valor contabilizado al cierre y el valor definitivo, y registrarla como **movimiento de ajuste en el período abierto**, referenciando el lote y el período de origen.

**Precisión importante:** la propuesta externa habla de generar Notas Débito/Crédito contables. **CIMA no tiene contabilidad general** (8.1). Las notas crédito/débito existentes son documentos del auxiliar de proveedores, no asientos de mayor. Lo alcanzable hoy es dejar la diferencia registrada y auditable; cuando exista módulo contable, ese registro se convierte en el insumo de la propuesta de ajuste.

### 11.4 Capitalización de gastos al costo del inventario — **Prioridad media, esfuerzo alto**

**Situación actual:** los gastos de importación de las OC SECONDARY aparecen **únicamente en el reporte de liquidación**. El costo unitario del kardex refleja solo el precio del proveedor.

**Implicación:** el inventario **no está valorizado a costo de importación (landed cost)** y el costo de venta de cada factura está subvaluado en la proporción de flete y nacionalización. La rentabilidad completa solo se ve al liquidar el lote entero.

**Mejora propuesta:** prorratear los gastos sobre las unidades del lote y re-disparar el replay.

**Decisión pendiente de definir:** criterio de prorrateo (por valor, por peso, por volumen o por unidades) y si la ganancia justifica el esfuerzo frente a la rentabilidad por lote que el reporte de liquidación ya entrega.

### 11.5 Estado explícito y snapshot de liquidación — **Prioridad baja**

**Situación actual:** la liquidación es un cálculo derivado sin estados ni histórico.

**Mejora propuesta:** estados `TEMPORAL` / `DEFINITIVA` y persistencia de un snapshot al liquidar definitivamente, como constancia histórica.

**Observación:** no es necesario para operar — el reporte ya es correcto en todo momento. El valor real está en el snapshot como evidencia auditable, no en el estado.

### 11.6 Facturación parcial de un mismo Packing List — **Pendiente de definir alcance**

**Situación actual:** una factura por pagar puede cubrir **varios** Packing List, pero cada Packing List se costea con **una sola** factura y su estado es todo-o-nada (`PENDING_COST` → `COSTED`).

**Punto a aclarar con el negocio:** cuando la propuesta menciona "facturas parciales", ¿se refiere a que una factura cubre parte de la Orden de Compra —**caso ya soportado** mediante múltiples Packing List— o a que varias facturas cubren un mismo Packing List? El segundo caso **no está soportado** y requeriría cambio de modelo de datos, no solo de lógica.

---

## Anexo A — Mapa Técnico

| Componente | Ubicación |
|---|---|
| Motor de costeo y replay | `apps/backend/src/api/movkar/movkar.service.ts` |
| Recepción física (Packing List) | `apps/backend/src/api/package-list/package-list.service.ts` |
| Costeo definitivo (Factura por Pagar) | `apps/backend/src/api/payable-invoice/payable-invoice.service.ts` |
| Cierre de período | `apps/backend/src/api/periodo/periodo.service.ts` |
| Liquidación de lote | `apps/backend/src/api/liquidation/liquidation.service.ts` |
| Modelo de datos | `apps/backend/prisma/schema/business.prisma` |
| Pruebas del pool costeado | `apps/backend/src/api/movkar/movkar-costed-average.test.ts` |

### Funciones clave

| Función | Responsabilidad |
|---|---|
| `recomputarCostosPeriodo` | Replay cronológico determinístico de un `(producto, almacén, período)` |
| `actualizarCostoEntradaCeroConTx` | Fija el costo definitivo de una entrada y dispara el replay |
| `obtenerExistenciaCosteada` | Existencia total menos unidades en lotes sin costear |
| `obtenerSemillaAperturaPeriodo` | Semilla de apertura del replay desde el período anterior cerrado |
| `getLiquidationData` | Construye la liquidación completa del lote |
| `computeBoxesLeftToArrive` | Cajas pendientes por recibir, con piso en cero |
| `cerrarMes` | Arrastre de saldos y registro del cierre |
| `validarPreCierre` | Validación de entradas sin costear previa al cierre |

---

## Anexo B — Modelo de Datos

### Jerarquía de inventario

```
Kardex                (producto × almacén × período)
  └── KardexLote      (+ lote × documento de lote)
        └── KardexDet (detalle por movimiento)
              └── Movkar (movimiento individual)
```

### Documentos del ciclo de compra

```
PurchaseOrderG (MAIN)                    ← el lote es su número
  ├── PurchaseOrderU                     ← cantidades pedidas
  ├── PackageListG (1..N)                ← recepciones físicas
  │     └── PackageListU                 ← enlaza con el movimiento de kardex
  ├── PayableInvoiceG (vía tabla puente) ← costea las recepciones
  │     └── PayableInvoiceU
  └── PurchaseOrderG (SECONDARY, 0..N)   ← gastos de importación
        └── PayableInvoiceG              ← flete, aduana, agente, bodegaje
```

### Campos determinantes

| Campo | Función |
|---|---|
| `MVEsCostoTemporalCero` | Marca la entrada como pendiente de costear. Gobierna todo el modelo diferido. |
| `MVCostoSalida` | Costo de venta del movimiento. Cero = diferido. |
| `MVCostoUltimo` | Costo unitario fuente de la entrada. |
| `KCostoPromedio` | Promedio ponderado del producto/almacén en el período. Semilla del período siguiente. |
| `FUCostoPromedio` | Costo de la línea de factura de venta. Fuente de los indicadores de rentabilidad. |
| `PLGEstado` | `PENDING_COST` o `COSTED`. |
| `POGTipo` | `MAIN` (liquidable) o `SECONDARY` (gastos). |

---

*Documento de especificación funcional del comportamiento implementado. Cualquier cambio en la lógica descrita debe reflejarse aquí.*
