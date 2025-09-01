# Módulo Frontend: Movimientos de Kardex

Este documento describe la implementación del módulo frontend para los movimientos de kardex, siguiendo el patrón establecido por el módulo de proveedores.

## 🎯 Funcionalidades Implementadas

### 1. Gestión de Movimientos

- **Listado con paginación**: Tabla completa con filtros avanzados
- **Creación de movimientos**: Formulario modal con validaciones
- **Visualización de detalles**: Integración para ver detalles específicos
- **Búsqueda y filtros**: Sistema avanzado de filtros por múltiples criterios

### 2. Características Principales

- **Tipos de movimiento**: Soporte para entradas y salidas
- **Validaciones dinámicas**: Formulario que se adapta según el tipo
- **Integración con backend**: API completamente funcional
- **Estados de carga**: UX optimizada con indicadores de carga
- **Manejo de errores**: Mensajes específicos para cada tipo de error

## 📁 Estructura de Archivos

```
components/movkar/
├── movements-content.tsx         # Componente principal de contenido
├── movement-table.tsx           # Tabla de movimientos con paginación
├── movement-form.tsx            # Formulario para crear movimientos
├── movement-filters.tsx         # Filtros avanzados y búsqueda
├── movement-actions.tsx         # Botones de acción principales
├── hooks/
│   ├── useMovimientos.ts        # Hooks de React Query
│   └── useMovimientoActions.ts  # Hooks para acciones y estados
└── README.md                    # Esta documentación

app/movements/
└── page.tsx                     # Página principal de movimientos

lib/api/
└── movimientos.ts              # API functions y tipos
```

## 🔧 Componentes Principales

### MovementsContent

**Archivo**: `movements-content.tsx`

- Componente principal que orquesta toda la funcionalidad
- Maneja estados globales (filtros, paginación, modales)
- Integra todos los subcomponentes

### MovementTable

**Archivo**: `movement-table.tsx`

- Tabla responsive con información completa de movimientos
- Paginación integrada
- Acciones por fila (ver detalles)
- Estados de carga y vacío

### MovementForm

**Archivo**: `movement-form.tsx`

- Formulario completo con validación usando React Hook Form + Zod
- Selectores dinámicos para productos, almacenes, proveedores, clientes
- Validaciones condicionales según tipo de movimiento
- Campos requeridos y opcionales según configuración

### MovementFilters

**Archivo**: `movement-filters.tsx`

- Búsqueda por texto libre
- Filtros por tipo de movimiento, fechas, documento
- Interfaz expandible/colapsible
- Indicadores visuales de filtros activos

## 🔗 API Integration

### Endpoints Utilizados

```typescript
// Listado con filtros
GET /api/inventario/movkar?page=1&search=aceite&tipoMovimiento=1

// Detalle por secuencial
GET /api/inventario/movkar/123

// Crear movimiento
POST /api/inventario/movkar
```

### Tipos de Datos

```typescript
interface Movimiento {
  MVId: number;
  MVOrgSecuencia: number;
  MVTipoMovimientoId: number;
  MVLoteId: number;
  MVFecha: string;
  MVCantidad: number;
  MVCostoPrecio: number;
  // ... más campos con relaciones
}
```

## 🎨 Características de UX/UI

### 1. Tabla Responsive

- **Columnas principales**: Secuencial, Tipo, Producto, Fecha, Cantidad, Costo
- **Información secundaria**: Lote, Documento, Proveedor/Cliente, Almacén
- **Estados visuales**: Badges para tipos (entrada/salida), colores diferenciados
- **Acciones**: Menú dropdown con opciones contextuales

### 2. Formulario Inteligente

- **Validación en tiempo real**: Usando Zod schemas
- **Campos condicionales**: Proveedor solo para entradas, Cliente solo para salidas
- **Búsqueda integrada**: En selectores de productos, proveedores y clientes
- **Calendario**: Selector de fechas con restricciones

### 3. Filtros Avanzados

- **Interfaz expandible**: Filtros básicos y avanzados
- **Rangos de fechas**: Con validación lógica
- **Indicadores visuales**: Chips que muestran filtros activos
- **URL sync**: Estado de filtros reflejado en URL

## 🔄 Flujo de Datos

### 1. Listado de Movimientos

```mermaid
graph TD
    A[Página carga] --> B[useMovimientos hook]
    B --> C[API call con filtros]
    C --> D[Datos cacheados en React Query]
    D --> E[Tabla renderizada]
    E --> F[Usuario aplica filtros]
    F --> B
```

### 2. Creación de Movimiento

```mermaid
graph TD
    A[Usuario abre modal] --> B[Formulario renderizado]
    B --> C[Carga selectores]
    C --> D[Usuario llena datos]
    D --> E[Validación client-side]
    E --> F[Submit a API]
    F --> G[Invalidar cache]
    G --> H[Actualizar lista]
    H --> I[Cerrar modal]
```

## 🛡️ Validaciones y Seguridad

### 1. Validaciones Client-Side

```typescript
const movementFormSchema = z.object({
  tipoMovimientoId: z.number({ required_error: "Requerido" }),
  cantidad: z.number().min(0.01, "Debe ser mayor a 0"),
  fecha: z.date({ required_error: "Requerida" }),
  // ... más validaciones
});
```

### 2. Manejo de Errores

- **Errores de validación**: Mostrados en campos específicos
- **Errores de negocio**: Toasts informativos con contexto
- **Errores de red**: Fallbacks y reintentos automáticos
- **Estados de carga**: Indicadores visuales consistentes

## 🚀 Características Avanzadas

### 1. React Query Integration

- **Cache inteligente**: Datos persistentes entre navegación
- **Invalidación selectiva**: Actualización eficiente
- **Estados de carga**: Loading, error, success states
- **Optimistic updates**: UX mejorada para creación

### 2. URL State Management

- **Filtros en URL**: Estado persistente al recargar
- **Navegación**: Browser back/forward funcional
- **Compartir filtros**: URLs compartibles con estado

### 3. Performance Optimizations

- **Debounced search**: Reducir calls innecesarios
- **Lazy loading**: Selectores con búsqueda bajo demanda
- **Memoization**: Componentes optimizados para re-renders

## 📱 Responsive Design

### Breakpoints

- **Mobile**: Stack de filtros, tabla scrollable
- **Tablet**: Layout de 2 columnas en formularios
- **Desktop**: Layout completo con sidebar

### Adaptaciones

- **Tabla móvil**: Scroll horizontal con columnas fijas
- **Formulario móvil**: Stack vertical de campos
- **Filtros móviles**: Accordion expandible

## 🔮 Extensiones Futuras

### 1. Funcionalidades Planeadas

- **Página de detalles**: Ruta dinámica `/movements/[secuencial]`
- **Exportación**: Excel/PDF de movimientos filtrados
- **Reportes**: Dashboard con métricas de movimientos
- **Bulk actions**: Operaciones en lote

### 2. Integraciones

- **Módulo de clientes**: Una vez implementado el backend
- **Notificaciones**: Push notifications para movimientos críticos
- **Auditoría**: Trail de cambios y modificaciones

## 🎯 URLs y Navegación

### Rutas Principales

```
/movements                    # Listado principal
/movements?search=aceite     # Con filtros en URL
/movements?page=2&tipo=1     # Paginación y filtros
/movements/123               # Detalle (futuro)
```

### Sidebar Integration

- Ubicado en sección "Store"
- Icono: TrendingUp
- Label: "Movements"

## ✅ Estado Actual

El módulo está **completamente funcional** y listo para uso:

- ✅ **Frontend completo**: Todos los componentes implementados
- ✅ **Backend integrado**: API funcionando correctamente
- ✅ **Validaciones**: Client-side y server-side
- ✅ **UX optimizada**: Estados de carga, errores, éxito
- ✅ **Responsive**: Funciona en todos los dispositivos
- ✅ **Documentado**: README y comentarios en código

¡El módulo de movimientos está listo para producción! 🎉
