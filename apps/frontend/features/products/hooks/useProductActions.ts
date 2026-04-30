"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Producto } from "../types/server-types";
import {
  useCrearProducto,
  useActualizarProducto,
  useEliminarProducto,
} from "./useProducts";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";

// Hook base genérico para acciones de productos
export const useProductActions = (options?: {
  productId?: number;
  description?: string;
}) => {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productoAEliminar, setProductoAEliminar] = useState<{
    CKId: number;
    CKDescripcion: string;
  } | null>(null);
  const [productoAEditar, setProductoAEditar] = useState<Producto | null>(null);

  // Mutations
  const crearMutation = useCrearProducto();
  const editarMutation = useActualizarProducto();
  const eliminarMutation = useEliminarProducto();

  // Hook para manejar errores de eliminación
  const { handleDeleteError, handleDeleteSuccess } = useDeleteErrorHandler({
    entityName: "product",
    entityNamePlural: "products",
  });

  // Función para crear producto
  const handleCrearProducto = async (data: any): Promise<void> => {
    const result = await crearMutation.mutateAsync(data);
    if (!result) {
      throw new Error("Failed to create product");
    }
  };

  // Función para editar producto (desde lista)
  const handleEditarProductoFromList = async (data: any): Promise<void> => {
    if (!productoAEditar) {
      throw new Error("No hay producto seleccionado para editar");
    }

    try {
      await editarMutation.mutateAsync({
        id: productoAEditar.CKId,
        data,
      });
      setProductoAEditar(null);
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error al editar producto:", error);
      throw error;
    }
  };

  // Función para editar producto (desde detalles)
  const handleEditarProductoFromDetails = async (data: any): Promise<void> => {
    if (!options?.productId) {
      throw new Error("No product ID provided for editing");
    }

    try {
      await editarMutation.mutateAsync({
        id: options.productId,
        data,
      });
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error al editar producto:", error);
      throw error;
    }
  };

  // Función para eliminar producto
  const handleEliminarProducto = async (): Promise<void> => {
    const productId = options?.productId
      ? options.productId
      : productoAEliminar?.CKId;
    const description =
      options?.description || productoAEliminar?.CKDescripcion;

    if (!productId) {
      return;
    }

    try {
      await eliminarMutation.mutateAsync(productId);
      handleDeleteSuccess(description || "");
      setIsDeleteModalOpen(false);
      setProductoAEliminar(null);

      // Si estamos en la página de detalles, redirigir a la lista
      if (options?.productId) {
        router.push("/catalog");
      }
    } catch (error: any) {
      handleDeleteError(error);
    }
  };

  // Funciones para modales de creación
  const openCreateModal = () => {
    setProductoAEditar(null);
    setIsDialogOpen(true);
  };

  const closeModal = () => {
    setIsDialogOpen(false);
    setProductoAEditar(null);
  };

  // Funciones para modales de edición (desde lista)
  const openEditModalFromList = (producto: Producto) => {
    setProductoAEditar(producto);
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
  const openDeleteModal = (CKId?: number, CKDescripcion?: string) => {
    if (CKId && CKDescripcion) {
      setProductoAEliminar({ CKId, CKDescripcion });
    }
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setProductoAEliminar(null);
  };

  return {
    // Estados
    isDialogOpen,
    isEditModalOpen,
    isDeleteModalOpen,
    productoAEliminar,
    productoAEditar,

    // Acciones
    handleCrearProducto,
    handleEditarProductoFromList,
    handleEditarProductoFromDetails,
    handleEliminarProducto,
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
export const useProductListActions = () => {
  return useProductActions();
};

// Hook específico para detalles
export const useProductDetailsActions = (
  productId: number,
  description: string
) => {
  return useProductActions({
    productId,
    description,
  });
};
