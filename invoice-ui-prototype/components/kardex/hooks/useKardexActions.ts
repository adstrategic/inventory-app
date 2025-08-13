import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUpdateKardexSettings } from "./useKardex";
import { type Kardex, type UpdateKardexSettingsData } from "@/lib/api/kardex";

export function useKardexActions() {
  const router = useRouter();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [kardexToEdit, setKardexToEdit] = useState<Kardex | null>(null);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [kardexToDelete, setKardexToDelete] = useState<Kardex | null>(null);

  const updateKardexSettings = useUpdateKardexSettings();

  // Open create modal
  const openCreateModal = () => {
    setKardexToEdit(null);
    setDialogOpen(true);
  };

  // Open edit modal
  const openEditModal = (kardex: Kardex) => {
    setKardexToEdit(kardex);
    setDialogOpen(true);
  };

  // Open edit modal from list
  const openEditModalFromList = (kardex: Kardex) => {
    setKardexToEdit(kardex);
    setDialogOpen(true);
  };

  // Close modal
  const closeModal = () => {
    setDialogOpen(false);
    setKardexToEdit(null);
  };

  // Open delete modal
  const openDeleteModal = (kardex: Kardex) => {
    setKardexToDelete(kardex);
    setDeleteModalOpen(true);
  };

  // Close delete modal
  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setKardexToDelete(null);
  };

  // Handle kardex update
  const handleUpdateKardex = async (data: UpdateKardexSettingsData) => {
    if (!kardexToEdit) return;

    try {
      await updateKardexSettings.mutateAsync({
        sequence: kardexToEdit.KOrgSecuencia,
        data,
      });

      alert("Kardex settings updated successfully");
      closeModal();
    } catch (error) {
      console.error("Error updating kardex:", error);
      alert("Error updating kardex settings");
    }
  };

  // Navigate to kardex details
  const handleViewKardex = (sequence: number) => {
    router.push(`/kardex/${sequence}`);
  };

  return {
    // Modal states
    isDialogOpen,
    kardexToEdit,
    isDeleteModalOpen,
    kardexToDelete,

    // Actions
    openCreateModal,
    openEditModal,
    openEditModalFromList,
    closeModal,
    openDeleteModal,
    closeDeleteModal,
    handleUpdateKardex,
    handleViewKardex,

    // Loading states
    isUpdating: updateKardexSettings.isPending,
  };
}
