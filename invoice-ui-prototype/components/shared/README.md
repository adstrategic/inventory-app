# Componente EntityDetails - Reutilizable

Este componente permite crear páginas de detalles para cualquier entidad (proveedores, productos, clientes, etc.) de manera consistente y reutilizable.

## Características

- ✅ Diseño consistente y moderno
- ✅ Estados de carga y error
- ✅ Navegación intuitiva
- ✅ Acciones rápidas configurables
- ✅ Iconos personalizables
- ✅ Responsive design
- ✅ Skeleton loading
- ✅ Manejo de errores

## Uso Básico

```tsx
import {
  EntityDetails,
  EntitySection,
  EntityField,
  EntityAction,
} from "@/components/shared/entity-details";

// Preparar secciones de información
const sections: EntitySection[] = [
  {
    title: "Información General",
    icon: <User className="h-5 w-5" />,
    fields: [
      {
        label: "Nombre",
        value: entity.name,
        icon: <User className="h-4 w-4 text-muted-foreground" />,
      },
      {
        label: "Email",
        value: entity.email,
        icon: <Mail className="h-4 w-4 text-muted-foreground" />,
      },
    ],
  },
];

// Preparar acciones rápidas
const quickActions: EntityAction[] = [
  {
    label: "Ver Documentos",
    icon: <FileText className="h-6 w-6" />,
    onClick: () => console.log("Ver documentos"),
  },
];

return (
  <EntityDetails
    title="Nombre de la Entidad"
    subtitle="Subtítulo opcional"
    sections={sections}
    isLoading={isLoading}
    error={error}
    onEdit={handleEdit}
    onDelete={handleDelete}
    quickActions={quickActions}
  />
);
```

## Props

### Obligatorias

- `title`: Título principal de la entidad
- `sections`: Array de secciones con información
- `isLoading`: Estado de carga

### Opcionales

- `subtitle`: Subtítulo de la entidad
- `error`: Error si existe
- `onEdit`: Función para editar
- `onDelete`: Función para eliminar
- `quickActions`: Array de acciones rápidas
- `showEditButton`: Mostrar botón editar (default: true)
- `showDeleteButton`: Mostrar botón eliminar (default: true)
- `backButtonText`: Texto del botón volver (default: "Volver")
- `notFoundMessage`: Mensaje cuando no se encuentra la entidad
- `notFoundIcon`: Icono para el estado de error

## Interfaces

### EntityField

```tsx
interface EntityField {
  label: string;
  value: string | number | null | undefined;
  icon?: React.ReactNode;
  type?: "text" | "email" | "phone" | "address" | "url";
}
```

### EntitySection

```tsx
interface EntitySection {
  title: string;
  icon?: React.ReactNode;
  fields: EntityField[];
}
```

### EntityAction

```tsx
interface EntityAction {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: "default" | "outline" | "destructive";
}
```

## Ejemplos de Implementación

### Para Proveedores

```tsx
// Ver: components/suppliers/supplier-details.tsx
```

### Para Productos

```tsx
// Ver: components/products/product-details.tsx
```

## Estructura de URL

Para usar con páginas dinámicas de Next.js:

```
/suppliers/[id]/page.tsx
/products/[id]/page.tsx
/clients/[id]/page.tsx
```

## Hook Pattern

Cada entidad debería tener su propio hook:

```tsx
// hooks/useEntity.ts
export function useEntity(id: string) {
  return useQuery({
    queryKey: ["entity", id],
    queryFn: () => entityApi.getById(id),
    enabled: !!id,
  });
}
```

## Personalización

El componente es altamente personalizable:

- Iconos diferentes para cada sección
- Acciones rápidas específicas por entidad
- Mensajes de error personalizados
- Configuración de botones de acción
