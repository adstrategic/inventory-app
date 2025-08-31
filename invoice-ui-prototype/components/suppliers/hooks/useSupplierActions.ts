import { useState } from "react";
import { useRouter } from "next/navigation";
import { Proveedor } from "@/lib/api/proveedores";
import {
  useCrearProveedor,
  useActualizarProveedor,
  useEliminarProveedor,
} from "./useSuppliers";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";
import { buildDelta } from "@/lib/api/buildDelta";

// Hook base genérico para acciones de proveedores
export const useSupplierActions = (options?: {
  supplierId?: number;
  description?: string;
}) => {
  const router = useRouter();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [proveedorAEliminar, setProveedorAEliminar] = useState<{
    MPId: number;
    MPDescripcion: string;
  } | null>(null);
  const [proveedorAEditar, setProveedorAEditar] = useState<Proveedor | null>(
    null
  );

  // Mutations
  const crearMutation = useCrearProveedor();
  const editarMutation = useActualizarProveedor();
  const eliminarMutation = useEliminarProveedor();

  // Hook para manejar errores de eliminación
  const { handleDeleteError, handleDeleteSuccess } = useDeleteErrorHandler({
    entityName: "supplier",
    entityNamePlural: "suppliers",
  });

  // Función para crear proveedor
  const handleCrearProveedor = async (data: any): Promise<void> => {
    const result = await crearMutation.mutateAsync(data);
    if (!result) {
      throw new Error("Failed to create supplier");
    }
  };

  // Función unificada para editar proveedor
  const handleEditarProveedor = async (data: any): Promise<void> => {
    if (!proveedorAEditar) {
      throw new Error("No hay proveedor seleccionado para editar");
    }
    const delta = buildDelta<Proveedor>(proveedorAEditar, data);
    if (Object.keys(delta).length === 0) {
      console.log("No changes detected, skipping update");
      return; // nada cambió
    }

    try {
      await editarMutation.mutateAsync({
        id: proveedorAEditar.MPId,
        data: delta,
      });

      // Cerrar modales apropiados
      setProveedorAEditar(null);
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error al editar proveedor:", error);
      throw error;
    }
  };

  // Función para eliminar proveedor
  const handleEliminarProveedor = async (): Promise<void> => {
    const supplierId = options?.supplierId || proveedorAEliminar?.MPId;
    const description =
      options?.description || proveedorAEliminar?.MPDescripcion;

    if (!supplierId) {
      return;
    }

    try {
      await eliminarMutation.mutateAsync(supplierId);
      handleDeleteSuccess(description || "");
      setIsDeleteModalOpen(false);
      setProveedorAEliminar(null);

      router.push("/suppliers");
    } catch (error: any) {
      handleDeleteError(error);
    }
  };

  // Funciones para modales de creación
  const openCreateModal = () => {
    setProveedorAEditar(null);
    setIsCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
    setProveedorAEditar(null);
  };

  // Función unificada para abrir modal de edición
  const openEditModal = (proveedor: Proveedor) => {
    setProveedorAEditar(proveedor);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setProveedorAEditar(null);
  };

  // Funciones para modales de eliminación
  const openDeleteModal = (MPId?: number, MPDescripcion?: string) => {
    if (MPId && MPDescripcion) {
      setProveedorAEliminar({ MPId, MPDescripcion });
    }
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setProveedorAEliminar(null);
  };

  return {
    // Estados
    isCreateModalOpen,
    isEditModalOpen,
    isDeleteModalOpen,
    proveedorAEliminar,
    proveedorAEditar,

    // Acciones
    handleCrearProveedor,
    handleEditarProveedor,
    handleEliminarProveedor,
    openCreateModal,
    closeCreateModal,
    openEditModal,
    closeEditModal,
    openDeleteModal,
    closeDeleteModal,

    // Estados de loading
    isCreating: crearMutation.isPending,
    isUpdating: editarMutation.isPending,
    isDeleting: eliminarMutation.isPending,
  };
};

// Hook específico para listas
export const useSupplierListActions = () => {
  return useSupplierActions();
};

// Hook específico para detalles
export const useSupplierDetailsActions = (
  supplierId: number, // Hacemos el ID opcional
  description: string = "" // Valor por defecto vacío
) => {
  return useSupplierActions({
    supplierId,
    description,
  });
};
