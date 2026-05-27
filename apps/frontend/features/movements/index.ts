// Features exports - Movements Module

// Components
export { MovementActions } from "./components/MovementActions";
export { MovementTable } from "./components/MovementTable";
export { MovementFilters } from "./components/MovementFilters";
export { MovementContent } from "./components/MovementContent";
export { MovementDetail } from "./components/MovementDetail";
export { ActualizarCostoModal } from "./components/ActualizarCostoModal";
export { LoteSelector } from "./components/LoteSelector";

// Forms
export { MovementForm } from "./forms/MovementForm";
export { MovementFormModal } from "./forms/MovementFormModal";

// Hooks
export {
  useMovements,
  useMovement,
  useCrearMovimiento,
  useAlmacenes,
  useBuscarCiudades,
} from "./hooks/useMovements";
export { useMovementActions } from "./hooks/useMovementActions";
export { useMovementManager } from "./hooks/useMovementManager";
export { useCostoPromedio } from "./hooks/useCostoPromedio";
export { useLotesDisponibles } from "./hooks/useLotesDisponibles";
export { useActualizarCosto } from "./hooks/useActualizarCosto";

// Services
export {
  movementsApi,
  useMovementsQueries,
  movementsUtils,
} from "./services/movements.services";

// Types
export type {
  Movimiento,
  MovimientosResponse,
  FiltrosMovimientos,
  Almacen,
  LoteDisponible,
} from "./types/server-types";

// Schemas
export type { MovementFormData } from "./schemas/movement-form-schema";
export { createMovementFormSchema } from "./schemas/movement-form-schema";
