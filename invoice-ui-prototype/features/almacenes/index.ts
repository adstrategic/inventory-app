// Features exports - Almacenes Module

// Components
export { AlmacenActions } from "./components/AlmacenAction";
export { AlmacenTable } from "./components/AlmacenTable";
export { AlmacenDetail } from "./components/AlmacenDetail";
export { AlmacenFilters } from "./components/AlmacenFilter";
export { AlmacenContent } from "./components/AlmacenContent";

// Forms
export { AlmacenForm } from "./forms/AlmacenForm";
export { AlmacenFormModal } from "./forms/AlmacenFormModal";

// Hooks
export {
  useAlmacenes,
  useAlmacen,
  useCrearAlmacen,
  useActualizarAlmacen,
  useEliminarAlmacen,
} from "./hooks/useAlmacenes";
export { useAlmacenActions } from "./hooks/useAlmacenActions";
export { useAlmacenManager } from "./hooks/useAlmacenManager";
export { useAlmacenDelete } from "./hooks/useAlmacenDelete";

// Services
export { almacenesApi, useAlmacenesQueries } from "./services/almacenes.services";

export type {
  Almacen,
  AlmacenesResponse,
  CrearAlmacenData,
  ActualizarAlmacenData,
} from "./types/server-types";

// Schemas
export type {
  AlmacenFormData,
  ActualizarAlmacenData as ActualizarAlmacenDataFromSchema,
} from "./schemas/almacen-form-schema";

