"use client";

import { useTipoMovimiento } from "./hooks/useTmovkar";
import { useMovementTypeDetailsActions } from "./hooks/useMovementTypeActions";
import {
  EntityDetails,
  EntitySection,
  EntityField,
  EntityAction,
} from "@/components/shared/entity-details";
import { FileText, Settings, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { MovementTypeForm } from "./movement-type-form";
import { MovementTypeMovementsTable } from "./movement-type-movements-table";
import { EntityDeleteModal } from "../shared/entity-delete-modal";

interface MovementTypeDetailsContentProps {
  sequence: number;
}

export function MovementTypeDetailsContent({
  sequence,
}: MovementTypeDetailsContentProps) {
  const router = useRouter();

  // Hook para obtener el tipo de movimiento
  const {
    data: tipoMovimiento,
    isLoading,
    error,
  } = useTipoMovimiento(sequence);

  // Hook para acciones de detalles
  const {
    isEditModalOpen,
    isDeleteModalOpen,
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

  const handleViewMovements = () => {
    // TODO: Implement navigation to movements list
    console.log("View movements for type:", tipoMovimiento?.TId);
  };

  const handleAddMovement = () => {
    // TODO: Implement add movement functionality
    console.log("Add movement for type:", tipoMovimiento?.TId);
  };

  const handleBackToList = () => {
    router.push("/movement-types");
  };

  // Prepare information sections
  const sections: EntitySection[] = tipoMovimiento
    ? [
        {
          title: "General Information",
          icon: <FileText className="h-5 w-5" />,
          fields: [
            {
              label: "Description",
              value: tipoMovimiento.TDescripcion,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Abbreviation",
              value: tipoMovimiento.TAbreviatura,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Configuration",
          icon: <Settings className="h-5 w-5" />,
          fields: [
            {
              label: "Affects Inventory",
              value: tipoMovimiento.TAfecta ? "Yes" : "No",
              icon: <Settings className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Requires Client Purchase Order",
              value: tipoMovimiento.TPedido ? "Yes" : "No",
              icon: <Settings className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Requires Supplier Purchase Order",
              value: tipoMovimiento.TRequiere ? "Yes" : "No",
              icon: <Settings className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Requires Invoice",
              value: tipoMovimiento.TFactura ? "Yes" : "No",
              icon: <Settings className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Requires Supplier",
              value: tipoMovimiento.TProv ? "Yes" : "No",
              icon: <Settings className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
      ]
    : [];

  // Prepare quick actions
  const quickActions: EntityAction[] = [
    {
      label: "View Movements",
      icon: <FileText className="h-6 w-6" />,
      onClick: handleViewMovements,
    },
    {
      label: "Add Movement",
      icon: <Plus className="h-6 w-6" />,
      onClick: handleAddMovement,
    },
  ];

  return (
    <>
      <EntityDetails
        title={tipoMovimiento?.TDescripcion || ""}
        subtitle={
          tipoMovimiento
            ? `Type: ${
                tipoMovimiento.TTipo === 1 ? "1 - Entry" : "2 - Exit"
              } | Class: ${tipoMovimiento.TClase}`
            : ""
        }
        sections={sections}
        isLoading={isLoading}
        error={error}
        onEdit={openEditModalFromDetails}
        onDelete={openDeleteModal}
        quickActions={quickActions}
        notFoundMessage="The movement type you are looking for does not exist or has been deleted."
        notFoundIcon={<FileText className="h-12 w-12 text-muted-foreground" />}
        onBack={handleBackToList}
        backButtonText="Back to Movement Types"
      />

      {/* Movimientos asociados */}
      {tipoMovimiento && (
        <div className="mt-6">
          <MovementTypeMovementsTable
            sequence={sequence}
            tipoMovimiento={tipoMovimiento}
          />
        </div>
      )}

      {/* Edit Modal */}
      {tipoMovimiento && (
        <MovementTypeForm
          isDialogOpen={isEditModalOpen}
          onClose={closeEditModal}
          onSubmit={handleEditarTipoMovimientoFromDetails}
          tipoMovimientoAEditar={tipoMovimiento}
          isLoading={isUpdating}
        />
      )}

      {/* Delete Modal */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarTipoMovimiento}
        entity="movement type"
        entityName={tipoMovimiento?.TDescripcion || ""}
        isDeleting={isDeleting}
      />
    </>
  );
}
