"use client";

import { useUnit } from "./hooks/useUnits";
import { useUnitDetailsActions } from "./hooks/useUnitActions";
import {
  EntityDetails,
  EntitySection,
  EntityField,
  EntityAction,
} from "@/components/shared/entity-details";
import {
  Ruler,
  Hash,
  FileText,
  Package,
  BarChart3,
  Plus,
  Layers,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { UnitForm } from "./unit-form";
import { EntityDeleteModal } from "../shared/entity-delete-modal";
import { UnitProductsList } from "./unit-products-list";
import { Suspense } from "react";
import { PageLoading, SuspenseFallback } from "../loading-component";

interface UnitDetailsProps {
  unitSequence: string;
}

export function UnitDetails({ unitSequence }: UnitDetailsProps) {
  const { data: unit, isLoading, error } = useUnit(parseInt(unitSequence));

  // Hook para acciones de la página de detalles
  const {
    isEditModalOpen,
    isDeleteModalOpen,
    handleEditarUnidadFromDetails,
    handleEliminarUnidad,
    openEditModalFromDetails,
    closeEditModal,
    openDeleteModal,
    closeDeleteModal,
    isUpdating,
    isDeleting,
  } = useUnitDetailsActions(unit?.UMId || 0, unit?.UMDescripcion || "");

  const handleViewProducts = () => {
    // Scroll to products section
    document.getElementById("unit-products")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleViewStatistics = () => {
    // TODO: Implement navigation to unit usage statistics
    console.log("View unit statistics:", unit?.UMId);
  };

  const handleViewReports = () => {
    // TODO: Implement navigation to unit reports
    console.log("View unit reports:", unit?.UMId);
  };

  const handleAddProduct = () => {
    // Navigate to products page with unit pre-selected
    window.open("/products", "_blank");
  };

  // Prepare information sections
  const sections: EntitySection[] = unit
    ? [
        {
          title: "General Information",
          icon: <Ruler className="h-5 w-5" />,
          fields: [
            {
              label: "Name",
              value: unit.UMNombre,
              icon: <Ruler className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Description",
              value: unit.UMDescripcion,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
      ]
    : [];

  // Prepare quick actions
  const quickActions: EntityAction[] = [
    {
      label: "View Products",
      icon: <Package className="h-6 w-6" />,
      onClick: handleViewProducts,
    },
    {
      label: "Add Product",
      icon: <Plus className="h-6 w-6" />,
      onClick: handleAddProduct,
    },
    {
      label: "View Statistics",
      icon: <BarChart3 className="h-6 w-6" />,
      onClick: handleViewStatistics,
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
        title={unit?.UMDescripcion || ""}
        subtitle={unit ? `Unit: ${unit.UMNombre}` : ""}
        sections={sections}
        isLoading={isLoading}
        error={error}
        onEdit={openEditModalFromDetails}
        onDelete={openDeleteModal}
        quickActions={quickActions}
        notFoundMessage="The unit you are looking for does not exist or has been deleted."
        notFoundIcon={<Ruler className="h-12 w-12 text-muted-foreground" />}
      />

      {/* Products List Section */}
      {unit && (
        <div id="unit-products" className="mt-6 px-4 mb-10">
          <Suspense fallback={<SuspenseFallback />}>
            <UnitProductsList unitId={unit.UMId} unitName={unit.UMNombre} />
          </Suspense>
        </div>
      )}

      {/* Edit Modal */}
      {unit && (
        <UnitForm
          isDialogOpen={isEditModalOpen}
          onClose={closeEditModal}
          onSubmit={handleEditarUnidadFromDetails}
          unidadAEditar={unit}
          isLoading={isUpdating}
        />
      )}

      {/* Delete Modal */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarUnidad}
        entity="unit"
        entityName={unit?.UMDescripcion || ""}
        isDeleting={isDeleting}
      />
    </>
  );
}
