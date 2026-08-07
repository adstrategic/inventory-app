// Expense catalog types
export interface ExpenseCatalog {
  CGId: number;
  CGOrganizationId: string;
  CGOrgSecuencia: number;
  CGDescripcion: string;
  CGPrecioPublico: number;
  creadoOModificado: string;
  usuario: string;
}

export interface ExpenseCatalogResponse {
  data: ExpenseCatalog[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}
