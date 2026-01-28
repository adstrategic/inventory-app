// Features exports - Facturas Module

// Components
export { SaldosFacturasContent } from "./components/SaldosFacturasContent";
export { SaldosFacturasTable } from "./components/SaldosFacturasTable";
export { SaldosFacturasDetails } from "./components/SaldosFacturasDetails";
export { SaldosFacturasActions } from "./components/SaldosFacturasActions";
export { SaldosFacturasFilter } from "./components/SaldosFacturasFilter";
// export { SaldosFacturasEmitModal } from "./components/SaldosFacturasEmitModal";

// Forms
export { SaldosFacturasForm } from "./forms/SaldosFacturasForm";

// Hooks - Factura
export {
  useSaldosFacturas,
  useSaldosFactura,
  useUpdateSaldosFactura,
  useDeleteSaldosFactura,
  useNextFacturaNumber,
  useCreateSaldosFacturaHeader,
  useAddSaldosFacturaItem,
  useUpdateSaldosFacturaItem,
  useDeleteSaldosFacturaItem,
} from "./hooks/useSaldosFacturas";

// Services - Factura API (new)
export {
  facturaApi,
  facturaUtils,
  useSaldosFacturaQueries,
} from "./services/saldos-factura-api";

// Types - Factura (new)
export type {
  ServerFactura,
  ServerSaldosFacturaItem,
  ServerFacturasResponse,
  ServerCreateFacturaResponse,
  ServerUpdateFacturaResponse,
  ServerEmitFacturaResponse,
} from "./types/server-types";

// Schemas - Factura (new)
export type {
  CreateSaldosFacturaHeaderData,
  UpdateSaldosFacturaData,
  SaldosFacturaItem,
} from "./schemas/saldos-factura-schema";
export {
  saldosFacturaHeaderSchema,
  updateSaldosFacturaSchema,
  saldosFacturaItemSchema,
} from "./schemas/saldos-factura-schema";

// Form types
export type { SaldosFacturasFormData } from "./forms/hooks/useSaldosFacturasForm";
