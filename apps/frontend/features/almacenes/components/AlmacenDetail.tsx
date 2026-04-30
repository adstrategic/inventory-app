"use client";

import { useAlmacen } from "../hooks/useAlmacenes";
import { useAlmacenManager } from "../hooks/useAlmacenManager";
import { useAlmacenDelete } from "../hooks/useAlmacenDelete";
import { AlmacenFormModal } from "../forms/AlmacenFormModal";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import {
  EntityDetails,
  EntitySection,
  EntityAction,
} from "@/components/shared/entity-details";
import {
  Warehouse,
  FileText,
  MapPin,
  Phone,
  User,
  Plus,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface AlmacenDetailProps {
  almacenSequence: string;
}

export function AlmacenDetail({ almacenSequence }: AlmacenDetailProps) {
  const {
    data: almacen,
    isLoading,
    error,
  } = useAlmacen(parseInt(almacenSequence));

  const router = useRouter();

  // Hook para Formulario
  const almacenManager = useAlmacenManager();

  // Hook para Eliminación con redirección
  const almacenDelete = useAlmacenDelete({
    onAfterDelete: () => router.push("/warehouses"),
  });

  const handleViewInventory = () => {
    // TODO: Implement navigation to warehouse inventory
    console.log("View warehouse inventory:", almacen?.ALId);
  };

  const handleViewMovements = () => {
    // TODO: Implement navigation to warehouse movements
    console.log("View warehouse movements:", almacen?.ALId);
  };

  const handleViewReports = () => {
    // TODO: Implement navigation to warehouse reports
    console.log("View warehouse reports:", almacen?.ALId);
  };

  const handleAddInventory = () => {
    // TODO: Navigate to inventory page with warehouse pre-selected
    console.log("Add inventory to warehouse:", almacen?.ALId);
  };

  // Prepare information sections
  const sections: EntitySection[] = almacen
    ? [
        {
          title: "General Information",
          icon: <Warehouse className="h-5 w-5" />,
          fields: [
            {
              label: "Name",
              value: almacen.ALNombre,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Responsible",
              value: almacen.ALResponsable,
              icon: <User className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Address",
              value: almacen.ALDireccion,
              icon: <MapPin className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Phone",
              value: almacen.ALTelefono || "Not specified",
              icon: <Phone className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
      ]
    : [];

  // Prepare quick actions
  const quickActions: EntityAction[] = [
    {
      label: "View Inventory",
      icon: <Warehouse className="h-6 w-6" />,
      onClick: handleViewInventory,
    },
    {
      label: "Add Inventory",
      icon: <Plus className="h-6 w-6" />,
      onClick: handleAddInventory,
    },
    {
      label: "View Movements",
      icon: <FileText className="h-6 w-6" />,
      onClick: handleViewMovements,
    },
    {
      label: "View Reports",
      icon: <FileText className="h-6 w-6" />,
      onClick: handleViewReports,
    },
  ];

  return (
    <>
      <EntityDetails
        title={almacen?.ALNombre || ""}
        subtitle={almacen ? `Warehouse #${almacen.ALOrgSecuencia}` : ""}
        sections={sections}
        isLoading={isLoading}
        error={error}
        onEdit={() => almacen && almacenManager.openEdit(almacen.ALOrgSecuencia)}
        onDelete={() =>
          almacen &&
          almacenDelete.openDeleteModal(
            almacen.ALId,
            almacen.ALNombre,
            almacen.ALOrgSecuencia
          )
        }
        quickActions={quickActions}
        notFoundMessage="The warehouse you are looking for does not exist or has been deleted."
        notFoundIcon={<Warehouse className="h-12 w-12 text-muted-foreground" />}
      />

      {/* Almacen Form Modal */}
      <AlmacenFormModal
        isOpen={almacenManager.isOpen}
        onClose={almacenManager.close}
        mode={almacenManager.mode}
        initialData={almacenManager.almacen}
        form={almacenManager.form}
        onSubmit={almacenManager.onSubmit}
        isLoading={almacenManager.isMutating}
        isLoadingAlmacen={almacenManager.isLoadingAlmacen}
        almacenError={almacenManager.almacenError}
      />

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={almacenDelete.isDeleteModalOpen}
        onClose={almacenDelete.closeDeleteModal}
        onConfirm={almacenDelete.handleDeleteConfirm}
        entity="warehouse"
        entityName={almacenDelete.almacenAEliminar?.nombre || ""}
        isDeleting={almacenDelete.isDeleting}
      />
    </>
  );
}

