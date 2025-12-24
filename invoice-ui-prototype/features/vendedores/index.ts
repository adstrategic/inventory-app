/**
 * Vendedores Module - Main Export File
 *
 * This module provides a complete vendor management system including:
 * - UI components for displaying and managing vendors
 * - Form components for creating and editing vendors
 * - Custom hooks for data fetching and state management
 * - Type definitions and validation schemas
 *
 * @module vendedores
 */

// ============================================================================
// COMPONENTS
// ============================================================================

// Main Content Components
export { VendedoresContent } from "./components/vendedores-content";
export { VendedorDetails } from "./components/vendedores-details";

// Action Components
export { VendedorActions } from "./components/vendedores-actions";
export { VendedorFilters } from "./components/vendedores-filter";
export { VendedorTable } from "./components/vendedores-table";

// ============================================================================
// FORMS
// ============================================================================

// Form Components
export { VendedorForm } from "./forms/VendedorForm";
export { VendedorFormModal } from "./forms/VendedorFormModal";

// Form Fields
export { BasicInfoFields } from "./forms/form-fields/BasicInfoFields";

// ============================================================================
// SCHEMAS
// ============================================================================

export {
  vendedorFormSchema,
  type CreateVendedorData,
  type UpdateVendedorData,
} from "./schemas/vendedor-form-schema";

// ============================================================================
// TYPES
// ============================================================================

export type { Vendedor, VendedoresResponse } from "./types/server-types";

// ============================================================================
// SERVICES
// ============================================================================

export {
  vendedoresApi,
  useVendedoresQueries,
} from "./services/vendedores.services";

// ============================================================================
// HOOKS
// ============================================================================

// Data Fetching Hooks
export {
  useVendedores,
  useVendedor,
  useCrearVendedor,
  useActualizarVendedor,
  useEliminarVendedor,
} from "./hooks/useVendedores";

// Business Logic Hooks
export { useVendedorActions } from "./hooks/useVendedorActions";

// UI Management Hooks
export { useVendedorManager } from "./hooks/useVendedorManager";
export { useVendedorDelete } from "./hooks/useVendedorDelete";

// Form Hook (legacy - kept for backward compatibility if needed)
export { useVendedorForm } from "./hooks/useVendedorForm";

// ============================================================================
// UTILS
// ============================================================================

export { transformFromApiFormat } from "./lib/utils";
