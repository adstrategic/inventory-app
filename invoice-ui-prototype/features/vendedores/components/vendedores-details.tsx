"use client";

// Next.js
import { useRouter } from "next/navigation";

// Icons
import {
  User,
  Phone,
  Mail,
  FileText,
  CreditCard,
  DollarSign,
} from "lucide-react";

// Hooks
import { useVendedor } from "../hooks/useVendedores";
import { useVendedorManager } from "../hooks/useVendedorManager";
import { useVendedorDelete } from "../hooks/useVendedorDelete";

// Components
import { VendedorFormModal } from "../forms/VendedorFormModal";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import {
  EntityDetails,
  EntitySection,
  EntityField,
  EntityAction,
} from "@/components/shared/entity-details";

interface VendedorDetailsProps {
  vendedorSequence: string;
}

export function VendedorDetails({ vendedorSequence }: VendedorDetailsProps) {
  const {
    data: vendedor,
    isLoading,
    error,
  } = useVendedor(parseInt(vendedorSequence));

  // Hook para Formulario
  const vendedorManager = useVendedorManager();

  // Hook para Eliminación con redirección
  const vendedorDelete = useVendedorDelete({
    onAfterDelete: () => router.push("/vendors"),
  });

  const router = useRouter();
  const handleViewInvoices = () => {
    // TODO: Implement navigation to vendor invoices
    console.log("View vendor invoices:", vendedor?.VId);
  };

  const handleViewOrders = () => {
    // TODO: Implement navigation to vendor orders
    console.log("View vendor orders:", vendedor?.VId);
  };

  const handleViewPayments = () => {
    // TODO: Implement navigation to vendor payments
    console.log("View vendor payments:", vendedor?.VId);
  };

  // Prepare information sections
  const sections: EntitySection[] = vendedor
    ? [
        {
          title: "General Information",
          icon: <User className="h-5 w-5" />,
          fields: [
            {
              label: "Name",
              value: vendedor.VNombre,
              icon: <User className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "NIT/Cedula",
              value: vendedor.VNitCedula,
              icon: <CreditCard className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Phone",
              value: vendedor.VTelefono,
              icon: <Phone className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Email",
              value: vendedor.VCorreo,
              icon: <Mail className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Organization Sequence",
              value: vendedor.VOrgSecuencia.toString(),
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
      ]
    : [];

  // Prepare quick actions
  const quickActions: EntityAction[] = [
    {
      label: "View Invoices",
      icon: <FileText className="h-6 w-6" />,
      onClick: handleViewInvoices,
    },
    {
      label: "View Orders",
      icon: <User className="h-6 w-6" />,
      onClick: handleViewOrders,
    },
    {
      label: "View Payments",
      icon: <DollarSign className="h-6 w-6" />,
      onClick: handleViewPayments,
    },
  ];

  return (
    <>
      <EntityDetails
        title={vendedor?.VNombre || ""}
        subtitle={vendedor ? `NIT: ${vendedor.VNitCedula}` : ""}
        sections={sections}
        isLoading={isLoading}
        error={error}
        onEdit={() =>
          vendedor && vendedorManager.openEdit(vendedor.VOrgSecuencia)
        }
        onDelete={() =>
          vendedor &&
          vendedorDelete.openDeleteModal(vendedor.VId, vendedor.VNombre)
        }
        quickActions={quickActions}
        notFoundMessage="The vendor you are looking for does not exist or has been deleted."
        notFoundIcon={<User className="h-12 w-12 text-muted-foreground" />}
      />

      {/* Vendedor Form Modal */}
      <VendedorFormModal
        isOpen={vendedorManager.isOpen}
        onClose={vendedorManager.close}
        mode={vendedorManager.mode}
        initialData={vendedorManager.vendedor}
        form={vendedorManager.form}
        onSubmit={vendedorManager.onSubmit}
        isLoading={vendedorManager.isMutating}
        isLoadingVendedor={vendedorManager.isLoadingVendedor}
        vendedorError={vendedorManager.vendedorError}
      />

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={vendedorDelete.isDeleteModalOpen}
        onClose={vendedorDelete.closeDeleteModal}
        onConfirm={vendedorDelete.handleDeleteConfirm}
        entity="vendor"
        entityName={vendedorDelete.vendedorAEliminar?.descripcion || ""}
        isDeleting={vendedorDelete.isDeleting}
      />
    </>
  );
}
