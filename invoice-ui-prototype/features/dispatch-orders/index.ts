// Features exports - Dispatch Orders Module

// Components
export { DispatchOrdersContent } from "./components/DispatchOrdersContent";
export { DispatchOrdersTable } from "./components/DispatchOrdersTable";
export { DispatchOrderDetails } from "./components/DispatchOrderDetails";
export { DispatchOrderActions } from "./components/DispatchOrderActions";
export { DispatchOrderFilter } from "./components/DispatchOrderFilter";
export { DispatchOrderEmitModal } from "./components/DispatchOrderEmitModal";

// Forms
export { DispatchOrderForm } from "./forms/DispatchOrderForm";
export { DispatchOrderFormProvider } from "./forms/DispatchOrderFormProvider";
export { useDispatchOrderFormContext } from "./forms/DispatchOrderFormProvider";

// Hooks
export {
  useDispatchOrders,
  useDispatchOrder,
  useCreateDispatchOrder,
  useUpdateDispatchOrder,
  useEmitDispatchOrder,
  useDeleteDispatchOrder,
  useNextDispatchOrderNumber,
} from "./hooks/useDispatchOrders";
export { useDispatchOrderModal } from "./hooks/useDispatchOrderModal";

// Services
export {
  dispatchOrderApi,
  dispatchOrderUtils,
  useDispatchOrderQueries,
} from "./services/dispatch-order-api";
export type {
  ServerDispatchOrder,
  ServerDispatchOrderItem,
  ServerDispatchOrdersResponse,
  ServerCreateDispatchOrderResponse,
  ServerUpdateDispatchOrderResponse,
  ServerEmitDispatchOrderResponse,
} from "./types/server-types";

// Schemas
export type {
  CreateDispatchOrderData,
  UpdateDispatchOrderData,
  DispatchOrderItem,
  SubmitDispatchOrderData,
} from "./schemas/dispatch-order-schema";
export {
  createDispatchOrderSchema,
  updateDispatchOrderSchema,
  dispatchOrderItemSchema,
  submitDispatchOrderSchema,
} from "./schemas/dispatch-order-schema";

// Form types
export type { DispatchOrderFormData } from "./forms/hooks/useDispatchOrderForm";
