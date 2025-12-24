// Features exports - Facturas Module

// Components
export { FacturasContent } from "./components/FacturasContent";
export { FacturasTable } from "./components/FacturasTable";
export { FacturasDetails } from "./components/FacturasDetails";
export { FacturasActions } from "./components/FacturasActions";
export { FacturasFilter } from "./components/FacturasFilter";
export { FacturasEmitModal } from "./components/FacturasEmitModal";

// Forms
export { FacturasForm } from "./forms/FacturasForm";

// Hooks - Factura
export {
  useFacturas,
  useFactura,
  useCreateFactura,
  useUpdateFactura,
  useEmitFactura,
  useDeleteFactura,
  useNextFacturaNumber,
  useCreateFacturaHeader,
  useAddFacturaItem,
  useUpdateFacturaItem,
  useDeleteFacturaItem,
} from "./hooks/useFacturas";

// Services - Factura API (new)
export {
  facturaApi,
  facturaUtils,
  useFacturaQueries,
} from "./services/factura-api";

// Types - Factura (new)
export type {
  ServerFactura,
  ServerFacturaItem,
  ServerFacturasResponse,
  ServerCreateFacturaResponse,
  ServerUpdateFacturaResponse,
  ServerEmitFacturaResponse,
} from "./types/server-types";

// Schemas - Factura (new)
export type {
  CreateFacturaData,
  UpdateFacturaData,
  FacturaItem,
  SubmitFacturaData,
} from "./schemas/factura-schema";
export {
  createFacturaSchema,
  updateFacturaSchema,
  facturaItemSchema,
  submitFacturaSchema,
} from "./schemas/factura-schema";

// Form types
export type { FacturaFormData } from "./forms/hooks/useFacturaForm";
