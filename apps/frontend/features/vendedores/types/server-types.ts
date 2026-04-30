// Tipos - Using Prisma field names
export interface Vendedor {
  VId: number;
  VOrganizacionId: string;
  VNombre: string;
  VCorreo: string;
  VTelefono: string;
  VNitCedula: string;
  VOrgSecuencia: number;
  creadoOModificado: string;
  usuario: string;
}

export interface VendedoresResponse {
  data: Vendedor[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}
