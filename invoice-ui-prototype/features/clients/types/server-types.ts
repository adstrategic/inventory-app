import { Ciudad } from "@/lib/api/geography";
import type { Vendedor } from "@/features/vendedores/types/server-types";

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
  creadoOModificado: string;
  usuario: string;
  ciudad: Ciudad;
  vendedor?: Vendedor;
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
