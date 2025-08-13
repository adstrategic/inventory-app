"use client";

import { useProduct } from "./hooks/useProducts";
import { useProductDetailsActions } from "./hooks/useProductActions";
import {
  EntityDetails,
  EntitySection,
  EntityField,
  EntityAction,
} from "@/components/shared/entity-details";
import {
  Package,
  DollarSign,
  Hash,
  Tag,
  BarChart3,
  FileText,
  Ruler,
  Layers,
  TrendingUp,
  ShoppingCart,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { ProductForm } from "./product-form";
import { EntityDeleteModal } from "../entity-delete-modal";

interface ProductDetailsProps {
  productSecuencia: string;
}

export function ProductDetails({ productSecuencia }: ProductDetailsProps) {
  const {
    data: product,
    isLoading,
    error,
  } = useProduct(parseInt(productSecuencia));

  // Hook para acciones de la página de detalles
  const {
    isEditModalOpen,
    isDeleteModalOpen,
    handleEditarProductoFromDetails,
    handleEliminarProducto,
    openEditModalFromDetails,
    closeEditModal,
    openDeleteModal,
    closeDeleteModal,
    isUpdating,
    isDeleting,
  } = useProductDetailsActions(
    product?.CKId || 0,
    product?.CKDescripcion || ""
  );

  const handleViewInventory = () => {
    // TODO: Implement navigation to product inventory
    console.log("View product inventory:", product?.CKId);
  };

  const handleViewSales = () => {
    // TODO: Implement navigation to product sales
    console.log("View product sales:", product?.CKId);
  };

  const handleViewKardex = () => {
    // TODO: Implement navigation to product kardex
    console.log("View product kardex:", product?.CKId);
  };

  const handleViewReports = () => {
    // TODO: Implement navigation to product reports
    console.log("View product reports:", product?.CKId);
  };

  // Prepare information sections
  const sections: EntitySection[] = product
    ? [
        {
          title: "General Information",
          icon: <Package className="h-5 w-5" />,
          fields: [
            {
              label: "Product Code",
              value: product.CKCodigo.toString(),
              icon: <Hash className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Description",
              value: product.CKDescripcion,
              icon: <Package className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Reference",
              value: product.CKReferencia || "N/A",
              icon: <Tag className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Group",
              value: product.grupo.GDescripcion,
              icon: <Layers className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Unit of Measure",
              value: product.unidadDeMedida.UMNombre,
              icon: <Ruler className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Pricing Information",
          icon: <DollarSign className="h-5 w-5" />,
          fields: [
            {
              label: "Public Price",
              value: `$${product.CKPrecioPublico}`,
              icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Sale Price 1",
              value: `$${product.CKPrecioVenta1}`,
              icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Sale Price 2",
              value: `$${product.CKPrecioVenta2}`,
              icon: <DollarSign className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Margin Percentage",
              value: `${product.CKPorcenMargen}%`,
              icon: <TrendingUp className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Discount Limit",
              value: `${product.CKTopeDescuento}%`,
              icon: <BarChart3 className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        {
          title: "Tax Information",
          icon: <FileText className="h-5 w-5" />,
          fields: [
            {
              label: "VAT Rate",
              value: `${product.CKIva}%`,
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Tax Exempt",
              value: product.CKExento ? "Yes" : "No",
              icon: <FileText className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
      ]
    : [];

  // Prepare quick actions
  const quickActions: EntityAction[] = [
    {
      label: "View Inventory",
      icon: <BarChart3 className="h-6 w-6" />,
      onClick: handleViewInventory,
    },
    {
      label: "View Sales",
      icon: <ShoppingCart className="h-6 w-6" />,
      onClick: handleViewSales,
    },
    {
      label: "View Kardex",
      icon: <TrendingUp className="h-6 w-6" />,
      onClick: handleViewKardex,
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
        title={product?.CKDescripcion || ""}
        subtitle={product ? `Code: ${product.CKCodigo}` : ""}
        sections={sections}
        isLoading={isLoading}
        error={error}
        onEdit={openEditModalFromDetails}
        onDelete={openDeleteModal}
        quickActions={quickActions}
        notFoundMessage="The product you are looking for does not exist or has been deleted."
        notFoundIcon={<Package className="h-12 w-12 text-muted-foreground" />}
      />

      {/* Edit Modal */}
      {product && (
        <ProductForm
          isDialogOpen={isEditModalOpen}
          onClose={closeEditModal}
          onSubmit={handleEditarProductoFromDetails}
          productoAEditar={product}
          isLoading={isUpdating}
        />
      )}

      {/* Delete Modal */}
      <EntityDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleEliminarProducto}
        entity="product"
        entityName={product?.CKDescripcion || ""}
        isDeleting={isDeleting}
      />
    </>
  );
}
