# Componentes de Carga (Loading Components)

Este conjunto de componentes proporciona soluciones de carga reutilizables para diferentes escenarios en la aplicación de facturación.

## Componentes Disponibles

### 1. `LoadingComponent`

Componente principal con múltiples variantes para diferentes tipos de contenido.

#### Props

- `variant`: Tipo de skeleton a mostrar
  - `'default'`: Filas básicas de skeleton
  - `'table'`: Skeleton para tablas
  - `'card'`: Skeleton para tarjetas
  - `'form'`: Skeleton para formularios
  - `'list'`: Skeleton para listas
  - `'dashboard'`: Skeleton para dashboards
- `className`: Clases CSS adicionales
- `rows`: Número de filas a mostrar (por defecto: 3)
- `showHeader`: Mostrar header en variantes de tabla (por defecto: false)
- `showAvatar`: Mostrar avatares circulares (por defecto: false)
- `showActions`: Mostrar botones de acción (por defecto: false)

#### Ejemplos de Uso

```tsx
// Carga básica
<LoadingComponent variant="default" rows={5} />

// Carga de tabla con header y acciones
<LoadingComponent
  variant="table"
  rows={10}
  showHeader={true}
  showActions={true}
/>

// Carga de formulario
<LoadingComponent variant="form" rows={6} />

// Carga de dashboard
<LoadingComponent variant="dashboard" />
```

### 2. `SuspenseFallback`

Componente específico para usar como fallback en React Suspense.

```tsx
import { Suspense } from "react";
import { SuspenseFallback } from "./loading-component";

<Suspense fallback={<SuspenseFallback />}>
  <ComponenteQueSeCarga />
</Suspense>;
```

### 3. `PageLoading`

Componente para cargar páginas completas con layout completo.

```tsx
import { PageLoading } from "./loading-component";

// En un componente de página
if (isLoading) {
  return <PageLoading />;
}
```

## Casos de Uso Comunes

### 1. Carga de Tablas

```tsx
function DataTable({ data, isLoading }) {
  if (isLoading) {
    return (
      <LoadingComponent
        variant="table"
        rows={data?.length || 10}
        showHeader={true}
        showActions={true}
      />
    );
  }

  return (
    // Tabla real
  );
}
```

### 2. Carga de Formularios

```tsx
function CreateForm({ isLoading }) {
  if (isLoading) {
    return <LoadingComponent variant="form" rows={8} />;
  }

  return (
    // Formulario real
  );
}
```

### 3. Carga de Listas

```tsx
function UserList({ users, isLoading }) {
  if (isLoading) {
    return (
      <LoadingComponent
        variant="list"
        rows={users?.length || 5}
        showAvatar={true}
        showActions={true}
      />
    );
  }

  return (
    // Lista real
  );
}
```

### 4. Fallback de Suspense

```tsx
function App() {
  return (
    <Suspense fallback={<SuspenseFallback />}>
      <Router>{/* Rutas de la aplicación */}</Router>
    </Suspense>
  );
}
```

### 5. Carga de Páginas Completas

```tsx
function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchDashboardData()
      .then(setData)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <PageLoading />;
  }

  return (
    // Dashboard real
  );
}
```

## Personalización

### Estilos CSS

Los componentes usan Tailwind CSS y pueden personalizarse con clases adicionales:

```tsx
<LoadingComponent variant="table" className="bg-gray-50 p-4 rounded-lg" />
```

### Temas

Los componentes respetan el tema de la aplicación y usan las clases CSS del sistema de diseño:

- `bg-muted`: Color de fondo del skeleton
- `border-primary`: Color del spinner en SuspenseFallback
- `animate-pulse`: Animación de pulso para los skeletons

## Mejores Prácticas

1. **Usar la variante correcta**: Selecciona la variante que mejor represente el contenido que se está cargando.

2. **Número de filas apropiado**: Usa `rows` para mostrar un número realista de elementos que se están cargando.

3. **Consistencia visual**: Mantén consistencia en el uso de los componentes de carga en toda la aplicación.

4. **Accesibilidad**: Los skeletons proporcionan una mejor experiencia de usuario que spinners simples.

5. **Performance**: Los componentes están optimizados para renderizado eficiente.

## Dependencias

- `@/components/ui/skeleton`: Componente base de skeleton
- `@/lib/utils`: Utilidades para manejo de clases CSS
- `react`: Para hooks y componentes
- `tailwindcss`: Para estilos

## Ejemplos Completos

Ver `loading-examples.tsx` para ejemplos detallados de uso de todos los componentes.
