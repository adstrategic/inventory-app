"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExpenseCatalog } from "../types/server-types";
import {
  useCrearExpensesCatalog,
  useActualizarExpensesCatalog,
  useEliminarExpensesCatalog,
} from "./useExpensesCatalogs";
import { useDeleteErrorHandler } from "@/hooks/useDeleteErrorHandler";

// Hook base genérico para acciones de gastos
export const useExpensesCatalogActions = (options?: {
  expenseId?: number;
  description?: string;
}) => {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [gastoAEliminar, setGastoAEliminar] = useState<{
    CGId: number;
    CGDescripcion: string;
  } | null>(null);
  const [gastoAEditar, setGastoAEditar] = useState<ExpenseCatalog | null>(null);

  // Mutations
  const crearMutation = useCrearExpensesCatalog();
  const editarMutation = useActualizarExpensesCatalog();
  const eliminarMutation = useEliminarExpensesCatalog();

  // Hook para manejar errores de eliminación
  const { handleDeleteError, handleDeleteSuccess } = useDeleteErrorHandler({
    entityName: "expense",
    entityNamePlural: "expenses",
  });

  // Función para crear gasto
  const handleCrearGasto = async (data: any): Promise<void> => {
    const result = await crearMutation.mutateAsync(data);
    if (!result) {
      throw new Error("Failed to create expense");
    }
  };

  // Función para editar gasto (desde lista)
  const handleEditarGastoFromList = async (data: any): Promise<void> => {
    if (!gastoAEditar) {
      throw new Error("No expense selected for editing");
    }

    try {
      await editarMutation.mutateAsync({
        id: gastoAEditar.CGId,
        data,
      });
      setGastoAEditar(null);
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error editing expense:", error);
      throw error;
    }
  };

  // Función para editar gasto (desde detalles)
  const handleEditarGastoFromDetails = async (data: any): Promise<void> => {
    if (!options?.expenseId) {
      throw new Error("No expense ID provided for editing");
    }

    try {
      await editarMutation.mutateAsync({
        id: options.expenseId,
        data,
      });
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error editing expense:", error);
      throw error;
    }
  };

  // Función para eliminar gasto
  const handleEliminarGasto = async (): Promise<void> => {
    const expenseId = options?.expenseId
      ? options.expenseId
      : gastoAEliminar?.CGId;
    const description = options?.description || gastoAEliminar?.CGDescripcion;

    if (!expenseId) {
      return;
    }

    try {
      await eliminarMutation.mutateAsync(expenseId);
      handleDeleteSuccess(description || "");
      setIsDeleteModalOpen(false);
      setGastoAEliminar(null);

      // Si estamos en la página de detalles, redirigir a la lista
      if (options?.expenseId) {
        router.push("/expense-catalog");
      }
    } catch (error: any) {
      handleDeleteError(error);
    }
  };

  // Funciones para modales de creación
  const openCreateModal = () => {
    setGastoAEditar(null);
    setIsDialogOpen(true);
  };

  const closeModal = () => {
    setIsDialogOpen(false);
    setGastoAEditar(null);
  };

  // Funciones para modales de edición (desde lista)
  const openEditModalFromList = (gasto: ExpenseCatalog) => {
    setGastoAEditar(gasto);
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
  const openDeleteModal = (CGId?: number, CGDescripcion?: string) => {
    if (CGId && CGDescripcion) {
      setGastoAEliminar({ CGId, CGDescripcion });
    }
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setGastoAEliminar(null);
  };

  return {
    // Estados
    isDialogOpen,
    isEditModalOpen,
    isDeleteModalOpen,
    gastoAEliminar,
    gastoAEditar,

    // Acciones
    handleCrearGasto,
    handleEditarGastoFromList,
    handleEditarGastoFromDetails,
    handleEliminarGasto,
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
export const useExpensesCatalogListActions = () => {
  return useExpensesCatalogActions();
};

// Hook específico para detalles
export const useExpensesCatalogDetailsActions = (
  expenseId: number,
  description: string,
) => {
  return useExpensesCatalogActions({
    expenseId,
    description,
  });
};
