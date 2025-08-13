import { useState } from "react";
import { useRouter } from "next/navigation";
import { Proveedor } from "@/lib/api/proveedores";
import {
  useCrearProveedor,
  useActualizarProveedor,
  useEliminarProveedor,
} from "./useSuppliers";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";

// Hook base genérico para acciones de proveedores
export const useSupplierActions = (options?: {
  supplierId?: number;
  description?: string;
}) => {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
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

  // Función para editar proveedor (desde lista)
  const handleEditarProveedorFromList = async (data: any): Promise<void> => {
    if (!proveedorAEditar) {
      throw new Error("No hay proveedor seleccionado para editar");
    }

    try {
      await editarMutation.mutateAsync({
        id: proveedorAEditar.MPId,
        data,
      });
      setProveedorAEditar(null);
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error al editar proveedor:", error);
      throw error;
    }
  };

  // Función para editar proveedor (desde detalles)
  const handleEditarProveedorFromDetails = async (data: any): Promise<void> => {
    if (!options?.supplierId) {
      throw new Error("No supplier ID provided for editing");
    }

    try {
      await editarMutation.mutateAsync({
        id: options.supplierId,
        data,
      });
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
    setIsDialogOpen(true);
  };

  const closeModal = () => {
    setIsDialogOpen(false);
    setProveedorAEditar(null);
  };

  // Funciones para modales de edición (desde lista)
  const openEditModalFromList = (proveedor: Proveedor) => {
    setProveedorAEditar(proveedor);
    setIsDialogOpen(true);
  };

  // Funciones para modales de edición (desde detalles)
  const openEditModalFromDetails = () => {
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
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
    isDialogOpen,
    isEditModalOpen,
    isDeleteModalOpen,
    proveedorAEliminar,
    proveedorAEditar,

    // Acciones
    handleCrearProveedor,
    handleEditarProveedorFromList,
    handleEditarProveedorFromDetails,
    handleEliminarProveedor,
    openCreateModal,
    closeModal,
    openEditModalFromList,
    openEditModalFromDetails,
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
