"use client";

import { useAlmacen } from "./hooks/useAlmacenes";
import { useAlmacenDetailsActions } from "./hooks/useAlmacenActions";
import {
  EntityDetails,
  EntitySection,
  EntityField,
  EntityAction,
} from "@/components/shared/entity-details";
import {
  Warehouse,
  Hash,
  FileText,
  MapPin,
  Phone,
  User,
  Building,
  Plus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { AlmacenForm } from "./almacen-form";
import { EntityDeleteModal } from "../entity-delete-modal";

interface AlmacenDetailsProps {
  almacenSequence: string;
}

export function AlmacenDetails({ almacenSequence }: AlmacenDetailsProps) {
  const {
    data: almacen,
    isLoading,
    error,
  } = useAlmacen(parseInt(almacenSequence));

  // Hook para acciones de la página de detalles
  const {
    isEditModalOpen,
    isDeleteModalOpen,
    handleEditarAlmacenFromDetails,
    handleEliminarAlmacen,
    openEditModalFromDetails,
    closeEditModal,
    openDeleteModal,
    closeDeleteModal,
    isUpdating,
    isDeleting,
  } = useAlmacenDetailsActions(almacen?.ALId || 0, almacen?.ALNombre || "");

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
              label: "Sequence",
              value: almacen.ALOrgSecuencia.toString(),
              icon: <Hash className="h-4 w-4 text-muted-foreground" />,
            },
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
            {
              label: "Account Number",
              value: almacen.ALCuentaContable || "Not specified",
              icon: <Building className="h-4 w-4 text-muted-foreground" />,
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
        onEdit={() => openEditModalFromDetails(almacen)}
        onDelete={openDeleteModal}
        quickActions={quickActions}
        notFoundMessage="The warehouse you are looking for does not exist or has been deleted."
        notFoundIcon={<Warehouse className="h-12 w-12 text-muted-foreground" />}
      />

      {/* Edit Modal */}
      {almacen && (
        <AlmacenForm
          isDialogOpen={isEditModalOpen}
          onClose={closeEditModal}
          onSubmit={handleEditarAlmacenFromDetails}
          almacenAEditar={almacen}
          isLoading={isUpdating}
        />
      )}

      {/* Delete Modal */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarAlmacen}
        entity="warehouse"
        entityName={almacen?.ALNombre || ""}
        isDeleting={isDeleting}
      />
    </>
  );
}
