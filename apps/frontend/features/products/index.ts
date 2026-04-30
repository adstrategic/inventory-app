// Features exports - Products Module

// Components
export { ProductAction } from "./components/ProductAction";
export { ProductTable } from "./components/ProductTable";
export { ProductDetail } from "./components/ProductDetail";
export { ProductFilter } from "./components/ProductFilter";
export { ProductContent } from "./components/ProductContent";

// Forms
export { ProductForm } from "./forms/ProductForm";
export { ProductFormModal } from "./forms/ProductFormModal";

// Form Fields
export { BasicInfoFields } from "./forms/form-fields/BasicInfoFields";
export { PricingFields } from "./forms/form-fields/PricingFields";
export { MarginFields } from "./forms/form-fields/MarginFields";
export { TaxFields } from "./forms/form-fields/TaxFields";

// Hooks
export {
  useProducts,
  useProduct,
  useCrearProducto,
  useActualizarProducto,
  useEliminarProducto,
} from "./hooks/useProducts";
export {
  useProductActions,
  useProductListActions,
  useProductDetailsActions,
} from "./hooks/useProductActions";
export { useProductManager } from "./hooks/useProductManager";
export { useProductDelete } from "./hooks/useProductDelete";

// Services
export {
  productosApi,
  useProductosQueries,
  productosUtils,
} from "./services/products.services";

// Types
export type {
  Producto,
  ProductosResponse,
  Grupo,
  GruposResponse,
  Unidad,
  UnidadesResponse,
} from "./types/server-types";

// Schemas
export type {
  ProductFormData,
  ActualizarProductoData,
} from "./schemas/product-form-schema";
export {
  productFormSchema,
  transformFromApiFormat,
} from "./schemas/product-form-schema";

// Selectors
export { GroupSelector } from "./selectors/GroupSelector";
export { UnitSelector } from "./selectors/UnitSelector";
