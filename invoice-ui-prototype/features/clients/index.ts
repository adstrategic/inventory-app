// Features exports - Dispatch Orders Module

// Components
export { ClientActions } from "./components/ClientAction";
export { ClientTable } from "./components/ClientTable";
export { ClientDetails } from "./components/ClientDetail";
export { ClientFilters } from "./components/ClientFilter";
export { ClientsContent } from "./components/ClientContent";

// Forms
export { ClientForm } from "./forms/ClientForm";
export { ClientFormModal } from "./forms/ClientFormModal";

// Hooks
export {
  useClientes,
  useCliente,
  useCrearCliente,
  useActualizarCliente,
  useEliminarCliente,
} from "./hooks/useClients";
export { useClientActions } from "./hooks/useClientActions";
export { useClientManager } from "./hooks/useClientManager";
export { useClientDelete } from "./hooks/useClientDelete";

// Services
export { clientesApi, useClientesQueries } from "./services/clients.services";

export type {
  Cliente,
  PedidoReciente,
  ClientesResponse,
} from "./types/server-types";

// Schemas
export type {
  ClientFormData,
  ActualizarClienteData,
} from "./schemas/client-form-schema";

// Utils
export * from "./lib/utils";
