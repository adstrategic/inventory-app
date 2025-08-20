"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Edit, Trash2, Plus } from "lucide-react";
import { useTipoMovimiento } from "./hooks/useTmovkar";
import { useMovementTypeDetailsActions } from "./hooks/useMovementTypeActions";
import { MovementTypeForm } from "./movement-type-form";
import { MovementTypeMovementsTable } from "./movement-type-movements-table";
import { EntityDeleteModal } from "../entity-delete-modal";
import { ErrorBoundary } from "@/components/error-boundary";
import { Skeleton } from "@/components/ui/skeleton";

interface MovementTypeDetailsContentProps {
  sequence: number;
}

export function MovementTypeDetailsContent({
  sequence,
}: MovementTypeDetailsContentProps) {
  const router = useRouter();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Hook para obtener el tipo de movimiento
  const {
    data: tipoMovimiento,
    isLoading,
    error,
  } = useTipoMovimiento(sequence);

  // Hook para acciones de detalles
  const {
    isEditModalOpen: isEditModalOpenFromHook,
    isDeleteModalOpen,
    tipoMovimientoAEliminar,
    handleEditarTipoMovimientoFromDetails,
    handleEliminarTipoMovimiento,
    openEditModalFromDetails,
    closeEditModal,
    openDeleteModal,
    closeDeleteModal,
    isUpdating,
    isDeleting,
  } = useMovementTypeDetailsActions(
    tipoMovimiento?.TId || 0,
    tipoMovimiento?.TDescripcion || ""
  );

  // Estado local para el modal de edición
  const [localEditModalOpen, setLocalEditModalOpen] = useState(false);

  // Manejo de errores
  if (error) {
    return <ErrorBoundary error={error} />;
  }

  // Loading state
  if (isLoading || !tipoMovimiento) {
    return (
      <div className="flex flex-col gap-6 p-4 md:p-8">
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-48" />
        </div>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-28" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-40" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleEditSubmit = async (data: any) => {
    await handleEditarTipoMovimientoFromDetails(data);
    setLocalEditModalOpen(false);
  };

  const handleOpenEditModal = () => {
    setLocalEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setLocalEditModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8">
      {/* Header con navegación y acciones */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/movement-types")}
            className="h-8 w-8"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {tipoMovimiento.TDescripcion}
            </h1>
            <p className="text-sm text-muted-foreground">Movement Type</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={handleOpenEditModal} variant="outline" size="sm">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button
            onClick={() => openDeleteModal()}
            variant="destructive"
            size="sm"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Información del tipo de movimiento */}
      <Card>
        <CardHeader>
          <CardTitle>Movement Type Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Description
                </label>
                <p className="text-lg font-medium">
                  {tipoMovimiento.TDescripcion}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Abbreviation
                </label>
                <p className="text-lg font-medium">
                  {tipoMovimiento.TAbreviatura}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Configuration
                </label>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge
                    variant={tipoMovimiento.TAfecta ? "default" : "secondary"}
                  >
                    {tipoMovimiento.TAfecta
                      ? "Affects Inventory"
                      : "No Inventory Effect"}
                  </Badge>
                  <Badge
                    variant={tipoMovimiento.TPedido ? "default" : "secondary"}
                  >
                    {tipoMovimiento.TPedido ? "Order Type" : "Not Order Type"}
                  </Badge>
                  <Badge
                    variant={tipoMovimiento.TFactura ? "default" : "secondary"}
                  >
                    {tipoMovimiento.TFactura
                      ? "Invoice Type"
                      : "Not Invoice Type"}
                  </Badge>
                  <Badge
                    variant={tipoMovimiento.TProv ? "default" : "secondary"}
                  >
                    {tipoMovimiento.TProv
                      ? "Provider Type"
                      : "Not Provider Type"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Movimientos asociados */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Associated Movements</CardTitle>
            {/* <Button size="sm" variant="outline">
              <Plus className="mr-2 h-4 w-4" />
              Add Movement
            </Button> */}
          </div>
        </CardHeader>
        <CardContent>
          <MovementTypeMovementsTable
            sequence={sequence}
            tipoMovimiento={tipoMovimiento}
          />
        </CardContent>
      </Card>

      {/* Modal de edición */}
      <MovementTypeForm
        isDialogOpen={localEditModalOpen}
        onClose={handleCloseEditModal}
        tipoMovimientoAEditar={tipoMovimiento}
        onSubmit={handleEditSubmit}
        isLoading={isUpdating}
      />

      {/* Modal de eliminación */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarTipoMovimiento}
        entity="movement type"
        entityName={tipoMovimiento.TDescripcion}
        isDeleting={isDeleting}
      />
    </div>
  );
}
