import { Ciudad } from "@/lib/api/geography";
import type { Vendedor } from "@/features/vendedores/types/server-types";

export interface ClienteBankRef {
  CBRId: number;
  CBRBancoNombre: string;
  CBRContactoNombre: string | null;
  CBRTelefono: string | null;
  CBRNumeroCuenta: string | null;
}

export interface ClienteTradeRef {
  CTRId: number;
  CTROrden: number;
  CTREmpresa: string;
  CTRContacto: string | null;
  CTRTelefono: string | null;
  CTRCorreo: string | null;
}

// Tipos - Using Prisma field names
export interface Cliente {
  CId: number;
  COrgSecuencia: number;
  CNitCedula: string;
  CRazonSocial: string;
  CNombreCliente: string;
  CDireccion: string;
  CCiudadId: number;
  CVendedorVId: number;
  CTelefono1: string;
  CTelefono2: string | null;
  CCorreo1: string;
  CCorreo2: string | null;
  CDiasParaVencerFactura: number;
  CRecordatorioPostVencido: number;
  CFechaIngreso: string;
  CCupoAutorizado: number;
  CAbonos: number;
  // Extended registration fields
  CFacturaDireccion: string | null;
  CCuentasPagaNombre: string | null;
  CAgenteNombre: string | null;
  CAgenteTelefono: string | null;
  CAgenteCorreo: string | null;
  CPacaLicencia: string | null;
  CAnosEnNegocio: number | null;
  CVentasEstimadasMes: number | string | null;
  creadoOModificado: string;
  usuario: string;
  ciudad: Ciudad;
  vendedor?: Vendedor;
  clienteBankRef: ClienteBankRef | null;
  clienteTradeRefs: ClienteTradeRef[];
}

export interface PedidoReciente {
  id: number;
  fecha: string;
  totalItems: number;
  valor: number;
  estado: string;
}

export interface FacturaReciente {
  id: number;
  fecha: string;
  totalItems: number;
  estado: string;
}

export interface ClientesResponse {
  data: Cliente[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}
