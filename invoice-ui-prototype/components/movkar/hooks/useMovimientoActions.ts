// hooks/useMovimientoActions.ts
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCrearMovimiento } from "./useMovimientos";
import type { CrearMovimientoData } from "@/lib/api/movimientos";

export function useMovimientoListActions() {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [movimientoSeleccionado, setMovimientoSeleccionado] = useState<
    number | null
  >(null);

  // Mutations
  const crearMovimientoMutation = useCrearMovimiento();

  // Estados de carga
  const isCreating = crearMovimientoMutation.isPending;

  // Funciones para manejar modales
  const openCreateModal = () => {
    setIsDialogOpen(true);
  };

  const closeModal = () => {
    setIsDialogOpen(false);
  };

  const openDetailsModal = (secuencial: number) => {
    setMovimientoSeleccionado(secuencial);
    setIsDetailsModalOpen(true);
  };

  const closeDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setMovimientoSeleccionado(null);
  };

  // Función para crear movimiento
  const handleCrearMovimiento = async (data: CrearMovimientoData) => {
    try {
      const result = await crearMovimientoMutation.mutateAsync(data);

      toast.success("Movimiento creado exitosamente", {
        description: `Secuencial: ${result.data.MVOrgSecuencia}`,
      });

      closeModal();

      // Opcional: navegar al detalle del movimiento
      // router.push(`/movements/${result.data.MVOrgSecuencia}`);

      return result;
    } catch (error: any) {
      console.error("Error creando movimiento:", error);

      // Manejar diferentes tipos de errores
      if (error.message?.includes("existencias")) {
        toast.error("Stock insuficiente", {
          description: error.message,
        });
      } else if (error.message?.includes("cerrado")) {
        toast.error("Período cerrado", {
          description: error.message,
        });
      } else if (
        error.message?.includes("proveedor") ||
        error.message?.includes("cliente")
      ) {
        toast.error("Datos requeridos", {
          description: error.message,
        });
      } else {
        toast.error("Error al crear movimiento", {
          description: error.message || "Ha ocurrido un error inesperado",
        });
      }

      throw error;
    }
  };

  // Función para ver detalles
  const handleVerDetalles = (secuencial: number) => {
    router.push(`/movements/${secuencial}`);
  };

  return {
    // Estados
    isDialogOpen,
    isDetailsModalOpen,
    movimientoSeleccionado,
    isCreating,

    // Acciones
    handleCrearMovimiento,
    handleVerDetalles,
    openCreateModal,
    closeModal,
    openDetailsModal,
    closeDetailsModal,
  };
}

// Hook para acciones específicas de formulario
export function useMovimientoFormActions() {
  const [selectedTipo, setSelectedTipo] = useState<number | null>(null);
  const [selectedProducto, setSelectedProducto] = useState<number | null>(null);
  const [selectedAlmacen, setSelectedAlmacen] = useState<number | null>(null);
  const [selectedProveedor, setSelectedProveedor] = useState<number | null>(
    null
  );
  const [selectedCliente, setSelectedCliente] = useState<number | null>(null);

  const resetForm = () => {
    setSelectedTipo(null);
    setSelectedProducto(null);
    setSelectedAlmacen(null);
    setSelectedProveedor(null);
    setSelectedCliente(null);
  };

  return {
    // Estados
    selectedTipo,
    selectedProducto,
    selectedAlmacen,
    selectedProveedor,
    selectedCliente,

    // Setters
    setSelectedTipo,
    setSelectedProducto,
    setSelectedAlmacen,
    setSelectedProveedor,
    setSelectedCliente,

    // Utilidades
    resetForm,
  };
}

