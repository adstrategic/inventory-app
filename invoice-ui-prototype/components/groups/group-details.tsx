"use client";

import { useGroup } from "./hooks/useGroups";
import { useGroupDetailsActions } from "./hooks/useGroupActions";
import {
  EntityDetails,
  EntitySection,
  EntityField,
  EntityAction,
} from "@/components/shared/entity-details";
import { Layers, Hash, FileText, Package, BarChart3, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { GroupForm } from "./group-form";
import { EntityDeleteModal } from "../shared/entity-delete-modal";
import { GroupProductsList } from "./group-products-list";
import { SuspenseFallback } from "../loading-component";
import { Suspense } from "react";

interface GroupDetailsProps {
  groupSequence: string;
}

export function GroupDetails({ groupSequence }: GroupDetailsProps) {
  const { data: group, isLoading, error } = useGroup(parseInt(groupSequence));

  // Hook para acciones de la página de detalles
  const {
    isEditModalOpen,
    isDeleteModalOpen,
    handleEditarGrupoFromDetails,
    handleEliminarGrupo,
    openEditModalFromDetails,
    closeEditModal,
    openDeleteModal,
    closeDeleteModal,
    isUpdating,
    isDeleting,
  } = useGroupDetailsActions(group?.GId || 0, group?.GDescripcion || "");

  const handleViewProducts = () => {
    // Scroll to products section
    document.getElementById("group-products")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleViewStatistics = () => {
    // TODO: Implement navigation to group statistics
    console.log("View group statistics:", group?.GId);
  };

  const handleViewReports = () => {
    // TODO: Implement navigation to group reports
    console.log("View group reports:", group?.GId);
  };

  const handleAddProduct = () => {
    // Navigate to products page with group pre-selected
    window.open("/products", "_blank");
  };

  // Prepare information sections
  const sections: EntitySection[] = group
    ? [
        {
          title: "General Information",
          icon: <Layers className="h-5 w-5" />,
          fields: [
            {
              label: "Group Number",
              value: group.GNro.toString(),
              icon: <Hash className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Description",
              value: group.GDescripcion,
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
        title={group?.GDescripcion || ""}
        subtitle={group ? `Group #${group.GNro}` : ""}
        sections={sections}
        isLoading={isLoading}
        error={error}
        onEdit={() => openEditModalFromDetails(group)}
        onDelete={openDeleteModal}
        quickActions={quickActions}
        notFoundMessage="The group you are looking for does not exist or has been deleted."
        notFoundIcon={<Layers className="h-12 w-12 text-muted-foreground" />}
      />

      {/* Products List Section */}
      {group && (
        <div id="group-products" className="mt-6 p-4 mb-10">
          <Suspense fallback={<SuspenseFallback />}>
            <GroupProductsList
              groupId={group.GId}
              groupName={group.GDescripcion}
            />
          </Suspense>
        </div>
      )}

      {/* Edit Modal */}
      {group && (
        <GroupForm
          isDialogOpen={isEditModalOpen}
          onClose={closeEditModal}
          onSubmit={handleEditarGrupoFromDetails}
          grupoAEditar={group}
          isLoading={isUpdating}
        />
      )}

      {/* Delete Modal */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarGrupo}
        entity="group"
        entityName={group?.GDescripcion || ""}
        isDeleting={isDeleting}
      />
    </>
  );
}
