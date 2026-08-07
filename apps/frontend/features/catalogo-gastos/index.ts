// Features exports - Expense Catalog Module (catalogo-gastos)

// Components
export { ExpensesCatalogAction } from "./components/ExpensesCatalogAction";
export { ExpensesCatalogTable } from "./components/ExpensesCatalogTable";
export { ExpensesCatalogDetail } from "./components/ExpensesCatalogDetail";
export { ExpensesCatalogFilter } from "./components/ExpensesCatalogFilter";
export { ExpensesCatalogContent } from "./components/ExpensesCatalogContent";

// Forms
export { ExpensesCatalogForm } from "./forms/ExpensesCatalogForm";
export { ExpensesCatalogFormModal } from "./forms/ExpensesCatalogFormModal";

// Hooks
export {
  useExpensesCatalogs,
  useExpensesCatalog,
  useCrearExpensesCatalog,
  useActualizarExpensesCatalog,
  useEliminarExpensesCatalog,
} from "./hooks/useExpensesCatalogs";
export {
  useExpensesCatalogActions,
  useExpensesCatalogListActions,
  useExpensesCatalogDetailsActions,
} from "./hooks/useExpensesCatalogActions";
export { useExpensesCatalogManager } from "./hooks/useExpensesCatalogManager";
export { useExpensesCatalogDelete } from "./hooks/useExpensesCatalogDelete";

// Services
export {
  catalogoGastosApi,
  useCatalogoGastosQueries,
} from "./services/expensesCatalog.services";

// Types
export type {
  ExpenseCatalog,
  ExpenseCatalogResponse,
} from "./types/server-types";

// Schemas
export type {
  ExpenseCatalogFormData,
  ActualizarExpenseCatalogData,
} from "./schemas/expenses-catalog-form-schema";
export {
  expenseCatalogFormSchema,
  transformFromApiFormat,
} from "./schemas/expenses-catalog-form-schema";
