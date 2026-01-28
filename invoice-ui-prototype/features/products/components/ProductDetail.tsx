"use client";

import { useProduct } from "../hooks/useProducts";
import { useProductManager } from "../hooks/useProductManager";
import { useProductDelete } from "../hooks/useProductDelete";
import { ProductFormModal } from "../forms/ProductFormModal";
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
  GitBranch,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { EntityDeleteModal } from "@/components/shared/entity-delete-modal";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

interface ProductDetailProps {
  productSecuencia: string;
}

export function ProductDetail({ productSecuencia }: ProductDetailProps) {
  const {
    data: product,
    isLoading,
    error,
  } = useProduct(parseInt(productSecuencia));

  const router = useRouter();

  // Hook para Formulario
  const productManager = useProductManager();

  // Hook para Eliminación con redirección
  const productDelete = useProductDelete({
    onAfterDelete: () => router.push("/catalog"),
    redirectOnDelete: true,
  });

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
              label: "Description",
              value: product.CKDescripcion,
              icon: <Package className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Origin",
              value: product.CKOrigen || "N/A",
              icon: <Tag className="h-4 w-4 text-muted-foreground" />,
            },
            {
              label: "Unit of Measure",
              value: product.unidadDeMedida.UMNombre,
              icon: <Ruler className="h-4 w-4 text-muted-foreground" />,
            },
          ],
        },
        ...(product.productoPadre || (product.variantes && product.variantes.length > 0)
          ? [
              {
                title: "Variant Relationships",
                icon: <GitBranch className="h-5 w-5" />,
                fields: [
                  ...(product.productoPadre
                    ? [
                        {
                          label: "Parent Product",
                          value: (
                            <div className="flex items-center gap-2">
                              <Link
                                href={`/catalog/${product.productoPadre.CKOrgSecuencia}`}
                                className="text-primary hover:underline"
                              >
                                {product.productoPadre.CKDescripcion}
                              </Link>
                              <Badge variant="secondary" className="text-xs">
                                Variant
                              </Badge>
                            </div>
                          ),
                          icon: (
                            <GitBranch className="h-4 w-4 text-muted-foreground" />
                          ),
                        },
                      ]
                    : []),
                  ...(product.variantes && product.variantes.length > 0
                    ? [
                        {
                          label: "Variants",
                          value: (
                            <div className="space-y-1">
                              {product.variantes.map((variante) => (
                                <div
                                  key={variante.CKId}
                                  className="flex items-center gap-2"
                                >
                                  <Link
                                    href={`/catalog/${variante.CKOrgSecuencia}`}
                                    className="text-primary hover:underline text-sm"
                                  >
                                    {variante.CKDescripcion}
                                  </Link>
                                  {variante.CKOrigen && (
                                    <span className="text-xs text-muted-foreground">
                                      ({variante.CKOrigen})
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          ),
                          icon: (
                            <GitBranch className="h-4 w-4 text-muted-foreground" />
                          ),
                        },
                      ]
                    : []),
                ],
              },
            ]
          : []),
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

  return (
    <>
      <EntityDetails
        title={product?.CKDescripcion || ""}
        subtitle={
          product
            ? `Group: ${product.grupo.GNro} - ${product.grupo.GDescripcion} | Code: ${product.CKCodigo}`
            : ""
        }
        sections={sections}
        isLoading={isLoading}
        error={error}
        onEdit={() =>
          product && productManager.openEdit(product.CKOrgSecuencia)
        }
        onDelete={() =>
          product &&
          productDelete.openDeleteModal(product.CKId, product.CKDescripcion)
        }
        notFoundMessage="The product you are looking for does not exist or has been deleted."
        notFoundIcon={<Package className="h-12 w-12 text-muted-foreground" />}
      />

      {/* Product Form Modal */}
      <ProductFormModal
        isOpen={productManager.isOpen}
        onClose={productManager.close}
        mode={productManager.mode}
        initialData={productManager.product}
        form={productManager.form}
        onSubmit={productManager.onSubmit}
        isLoading={productManager.isMutating}
        isLoadingProduct={productManager.isLoadingProduct}
        productError={productManager.productError}
      />

      {/* Delete Confirmation Modal */}
      <EntityDeleteModal
        isOpen={productDelete.isDeleteModalOpen}
        onClose={productDelete.closeDeleteModal}
        onConfirm={productDelete.handleDeleteConfirm}
        entity="product"
        entityName={productDelete.productoAEliminar?.CKDescripcion || ""}
        isDeleting={productDelete.isDeleting}
      />
    </>
  );
}
