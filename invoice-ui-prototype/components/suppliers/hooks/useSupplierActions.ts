import { useState } from "react";
import { Proveedor } from "@/lib/api/proveedores";
import {
  useCrearProveedor,
  useActualizarProveedor,
  useEliminarProveedor,
} from "./useSuppliers";

export const useSupplierActions = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [proveedorAEditar, setProveedorAEditar] = useState<Proveedor | null>(
    null
  );

  // Mutations
  const crearMutation = useCrearProveedor();
  const editarMutation = useActualizarProveedor();
  const eliminarMutation = useEliminarProveedor();

  // Función para crear proveedor
  const handleCrearProveedor = async (data: any): Promise<void> => {
    const result = await crearMutation.mutateAsync(data);
    if (!result) {
      throw new Error("Failed to create supplier");
    }
  };

  // Función para editar proveedor
  const handleEditarProveedor = async (data: any): Promise<void> => {
    if (!proveedorAEditar) {
      throw new Error("No hay proveedor seleccionado para editar");
    }

    const result = await editarMutation.mutateAsync({
      id: proveedorAEditar.MPNro,
      data,
    });
    if (!result) {
      throw new Error("Failed to update supplier");
    }
    setProveedorAEditar(null);
  };

  // Función para eliminar proveedor
  const handleEliminarProveedor = async (id: string, descripcion: string) => {
    if (!confirm(`¿Eliminar proveedor "${descripcion}"?`)) {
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
  const openEditModal = (proveedor: Proveedor) => {
    setProveedorAEditar(proveedor);
    setIsDialogOpen(true);
  };

  // Función para cerrar el modal
  const closeModal = () => {
    setIsDialogOpen(false);
    setProveedorAEditar(null);
  };

  // Función para abrir el modal de creación
  const openCreateModal = () => {
    setProveedorAEditar(null);
    setIsDialogOpen(true);
  };

  return {
    // Estado
    isDialogOpen,
    proveedorAEditar,

    // Acciones
    handleCrearProveedor,
    handleEditarProveedor,
    handleEliminarProveedor,
    openEditModal,
    openCreateModal,
    closeModal,

    // Estados de loading
    isCreating: crearMutation.isPending,
    isUpdating: editarMutation.isPending,
    isDeleting: eliminarMutation.isPending,
  };
};
