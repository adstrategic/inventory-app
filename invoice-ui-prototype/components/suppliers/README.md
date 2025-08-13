# Funcionalidades de Proveedores

Este documento describe las funcionalidades implementadas para la gestión de proveedores, incluyendo la página de detalles dinámica y las acciones de edición y eliminación.

## 🎯 Funcionalidades Implementadas

### 1. Página de Detalles Dinámica

- **Ruta**: `/suppliers/[id]/page.tsx`
- **Componente**: `SupplierDetails`
- **Características**:
  - Toma el ID del proveedor desde la URL
  - Hace fetch automático usando `useProveedor`
  - Diseño reutilizable con `EntityDetails`
  - Estados de carga y error
  - Navegación intuitiva

### 2. Edición de Proveedores

- **Hook**: `useSupplierDetailsActions`
- **Componente**: `SupplierForm` (reutilizado)
- **Características**:
  - Modal de edición
  - Validación de formularios
  - Estados de carga
  - Manejo de errores
  - Actualización automática de datos

### 3. Eliminación de Proveedores

- **Componente**: `SupplierDeleteModal`
- **Características**:
  - Modal de confirmación
  - Validación antes de eliminar
  - Redirección automática después de eliminar
  - Estados de carga
  - Manejo de errores

## 📁 Estructura de Archivos

```
components/suppliers/
├── supplier-details.tsx              # Página de detalles
├── supplier-delete-modal.tsx         # Modal de eliminación
├── supplier-table-with-actions.tsx   # Tabla con acciones
├── hooks/
│   ├── useSuppliers.ts              # Hooks de API
│   ├── useSupplierActions.ts        # Acciones para listas
│   └── useSupplierDetailsActions.ts # Acciones para detalles
└── README.md                        # Esta documentación
```

## 🔧 Uso de las Funcionalidades

### Página de Detalles

```tsx
// app/suppliers/[id]/page.tsx
export default function SupplierPage({ params }: { params: { id: string } }) {
  return (
    <LayoutWrapper pageTitle="Detalles del Proveedor">
      <SupplierDetails supplierId={params.id} />
    </LayoutWrapper>
  );
}
```

### Hook de Acciones

```tsx
// En cualquier componente
const {
  isEditModalOpen,
  isDeleteModalOpen,
  handleEditarProveedor,
  handleEliminarProveedor,
  openEditModal,
  closeEditModal,
  openDeleteModal,
  closeDeleteModal,
  isUpdating,
  isDeleting,
} = useSupplierDetailsActions(supplierId);
```

### Modal de Eliminación

```tsx
<SupplierDeleteModal
  isOpen={isDeleteModalOpen}
  onClose={closeDeleteModal}
  onConfirm={handleEliminarProveedor}
  supplierName={supplier?.MPDescripcion || ""}
  isDeleting={isDeleting}
/>
```

## 🎨 Patrones de Diseño

### 1. Separación de Responsabilidades

- **Hooks**: Lógica de negocio y estado
- **Componentes**: UI y presentación
- **Modales**: Interacciones específicas

### 2. Reutilización de Componentes

- `SupplierForm`: Usado tanto para crear como editar
- `EntityDetails`: Componente genérico reutilizable
- `useSupplierActions`: Hook reutilizable para listas

### 3. Manejo de Estados

- Estados de carga (`isLoading`, `isUpdating`, `isDeleting`)
- Estados de modales (`isEditModalOpen`, `isDeleteModalOpen`)
- Manejo de errores con try/catch

## 🔄 Flujo de Datos

### Edición

1. Usuario hace clic en "Editar"
2. Se abre modal con datos del proveedor
3. Usuario modifica datos
4. Se envía actualización a la API
5. Se cierra modal y se actualizan datos

### Eliminación

1. Usuario hace clic en "Eliminar"
2. Se abre modal de confirmación
3. Usuario confirma eliminación
4. Se envía eliminación a la API
5. Se redirige a la lista de proveedores

## 🚀 URLs de Ejemplo

- `/suppliers/123456789` - Detalles del proveedor con NIT 123456789
- `/suppliers` - Lista de proveedores con acciones

## 📋 Próximos Pasos

### Funcionalidades Pendientes

- [ ] Mensajes de éxito/error con toast
- [ ] Validación más robusta en formularios
- [ ] Paginación en listas
- [ ] Filtros avanzados
- [ ] Exportación de datos

### Mejoras de UX

- [ ] Animaciones en modales
- [ ] Confirmación antes de salir sin guardar
- [ ] Autoguardado de formularios
- [ ] Búsqueda en tiempo real

## 🛠️ Troubleshooting

### Problemas Comunes

1. **Error de tipos en SupplierForm**

   - Verificar que todas las props requeridas estén presentes
   - Asegurar que `proveedorAEditar` sea del tipo correcto

2. **Modal no se abre**

   - Verificar que `isDialogOpen` esté correctamente conectado
   - Revisar que `openEditModal` se llame correctamente

3. **Datos no se actualizan**
   - Verificar que `queryClient.invalidateQueries` se ejecute
   - Revisar que las mutations se completen exitosamente

### Debugging

```tsx
// Para debuggear acciones
const handleEditarProveedor = async (data: any) => {
  console.log("Datos a editar:", data);
  try {
    await editarMutation.mutateAsync({ id: supplierId, data });
    console.log("Edición exitosa");
  } catch (error) {
    console.error("Error en edición:", error);
  }
};
```
