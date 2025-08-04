import { useState } from "react";
import { Producto } from "@/lib/api/productos";
import {
  useCrearProducto,
  useActualizarProducto,
  useEliminarProducto,
} from "./useProducts";

export const useProductActions = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [productoAEditar, setProductoAEditar] = useState<Producto | null>(null);

  // Mutations
  const crearMutation = useCrearProducto();
  const editarMutation = useActualizarProducto();
  const eliminarMutation = useEliminarProducto();

  // Función para crear producto
  const handleCrearProducto = async (data: any) => {
    try {
      const result = await crearMutation.mutateAsync(data);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error };
    }
  };

  // Función para editar producto
  const handleEditarProducto = async (data: any) => {
    if (!productoAEditar) {
      throw new Error("No product selected for editing");
    }

    try {
      const result = await editarMutation.mutateAsync({
        id: productoAEditar.id,
        data,
      });
      setProductoAEditar(null);
      return { success: true, data: result };
    } catch (error: any) {
      return { success: false, error };
    }
  };

  // Función para eliminar producto
  const handleEliminarProducto = async (id: number, descripcion: string) => {
    if (!confirm(`Delete product "${descripcion}"?`)) {
      return { success: false, cancelled: true };
    }

    try {
      await eliminarMutation.mutateAsync(id);
      return { success: true };
    } catch (error: any) {
      return { success: false, error };
    }
  };

  // Función para abrir el modal de edición
  const openEditModal = (producto: Producto) => {
    setProductoAEditar(producto);
    setIsDialogOpen(true);
  };

  // Función para cerrar el modal
  const closeModal = () => {
    setIsDialogOpen(false);
    setProductoAEditar(null);
  };

  // Función para abrir el modal de creación
  const openCreateModal = () => {
    setProductoAEditar(null);
    setIsDialogOpen(true);
  };

  return {
    // Estado
    isDialogOpen,
    productoAEditar,

    // Acciones
    handleCrearProducto,
    handleEditarProducto,
    handleEliminarProducto,
    openEditModal,
    openCreateModal,
    closeModal,

    // Estados de loading
    isCreating: crearMutation.isPending,
    isUpdating: editarMutation.isPending,
    isDeleting: eliminarMutation.isPending,
  };
};
