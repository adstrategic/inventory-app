export interface Bank {
  BId: number;
  BOrganizacionId: string;
  BNombre: string;
  BOrgSecuencia: number;
  creadoOModificado: string;
  usuario: string;
}

export interface BanksResponse {
  data: Bank[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}
