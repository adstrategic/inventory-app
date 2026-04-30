// // lib/api/facturas.ts
// import { getSession } from "next-auth/react";
// import handleApiResponse from "./handleApiResponse";
// import type {
//   CrearFacturaData,
//   ActualizarFacturaData,
// } from "@/features/dispatch-orders/schemas/factura-form";
// import { Cliente } from "@/features/clients";
// import { Vendedor } from "@/features/vendedores";
// import { Ciudad } from "./geography";
// import { Producto } from "./productos";

// const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// // Types - Using Prisma field names (Spanish backend, English frontend labels)
// export interface FacturaItem {
//   FUInvcaruniId: number;
//   FUCantidad: number;
//   FUVrUnitario: number;
//   FUDescuento: number;
//   FUImpuesto: number;
//   FUDetalle: number;
//   invcaruni?: Producto;
// }

// export interface Factura {
//   FGId: number;
//   FGNro: number;
//   FGOrgSecuencia: number;
//   FGClienteId: number;
//   FGVendedorId: number | null;
//   FGPago: "CONTADO" | "CANJE" | "CREDITO";
//   FGTipo: number;
//   FGZona: number;
//   FGValorTotalNeto: number;
//   FGValorTotalBruto: number;
//   FGAprobado: string;
//   FGDespachado: string;
//   FGFechaCreado: string;
//   FGFechaEmision: string | null;
//   FGFechaDespacho: string | null;
//   FGFechaFacturacion: string | null;
//   FGFechaVencimiento: string | null;
//   FGTelefono1: string;
//   FGTelefono2: string;
//   FGCorreo1: string;
//   FGCorreo2: string;
//   FGDireccionEntrega: string;
//   FGCiudadId: number;
//   FGCondicion1: string;
//   FGCondicion2: string;
//   FGCondicion3: string;
//   FGEstado: "DRAFT" | "EMITTED";
//   creadoOModificado: string;
//   usuario: string;
//   ciudad: Ciudad;
//   cltemae?: Cliente;
//   vendedor?: Vendedor;
//   facturau?: FacturaItem[];
// }

// export interface FacturasResponse {
//   data: Factura[];
//   pagination: {
//     page: number;
//     limit: number;
//     totalItems: number;
//     totalPages: number;
//   };
// }

// export interface SiguienteNumeroResponse {
//   siguienteNumero: number;
// }

// export interface CrearFacturaResponse {
//   message: string;
//   factura: Factura;
//   totals: {
//     bruto: number;
//     totalDescuentos: number;
//     subtotal: number;
//     totalIva: number;
//     total: number;
//     items: Array<{
//       productoId: number;
//       cantidad: number;
//       precioUnitario: number;
//       precioSinIva: number;
//       descuento: number;
//       subtotal: number;
//       valorIva: number;
//       total: number;
//       tieneIva: boolean;
//     }>;
//   };
// }

// export interface ActualizarFacturaResponse {
//   message: string;
//   factura: Factura;
// }

// export interface EmitirFacturaResponse {
//   message: string;
//   factura: Factura;
// }

// // Function helper to get headers with authentication
// async function getAuthHeaders(): Promise<HeadersInit> {
//   const session = await getSession();

//   if (!session?.accessToken) {
//     throw new Error("No active session");
//   }

//   return {
//     "Content-Type": "application/json",
//     Authorization: `Bearer ${session.accessToken}`,
//   };
// }

// // API Functions
// export const facturasApi = {
//   // Get all invoices with pagination and filters
//   async obtenerFacturas(params?: {
//     page?: number;
//     limit?: number;
//     search?: string;
//     estado?: "DRAFT" | "EMITTED";
//     clienteId?: number;
//     vendedorId?: number;
//     fechaDesde?: string;
//     fechaHasta?: string;
//   }): Promise<FacturasResponse> {
//     const searchParams = new URLSearchParams();

//     if (params?.page) searchParams.set("page", params.page.toString());
//     if (params?.limit) searchParams.set("limit", params.limit.toString());
//     if (params?.search) searchParams.set("search", params.search);
//     if (params?.estado) searchParams.set("estado", params.estado);
//     if (params?.clienteId)
//       searchParams.set("clienteId", params.clienteId.toString());
//     if (params?.vendedorId)
//       searchParams.set("vendedorId", params.vendedorId.toString());
//     if (params?.fechaDesde) searchParams.set("fechaDesde", params.fechaDesde);
//     if (params?.fechaHasta) searchParams.set("fechaHasta", params.fechaHasta);

//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/facturas?${searchParams}`,
//       {
//         method: "GET",
//         headers: await getAuthHeaders(),
//       }
//     );

//     return handleApiResponse<FacturasResponse>(response);
//   },

//   // Get invoice by sequence
//   async obtenerFactura(secuencia: number): Promise<Factura> {
//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/facturas/${secuencia}`,
//       {
//         method: "GET",
//         headers: await getAuthHeaders(),
//       }
//     );

//     return handleApiResponse<Factura>(response);
//   },

//   // Get next invoice number
//   async obtenerSiguienteNumero(): Promise<number> {
//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/facturas/siguiente-numero`,
//       {
//         method: "GET",
//         headers: await getAuthHeaders(),
//       }
//     );

//     const result = await handleApiResponse<SiguienteNumeroResponse>(response);
//     return result.siguienteNumero;
//   },

//   // Create new invoice (DRAFT)
//   async crearFactura(data: CrearFacturaData): Promise<CrearFacturaResponse> {
//     const response = await fetch(`${API_BASE_URL}/api/inventario/facturas`, {
//       method: "POST",
//       headers: await getAuthHeaders(),
//       body: JSON.stringify(data),
//     });

//     return handleApiResponse<CrearFacturaResponse>(response);
//   },

//   // Update invoice (DRAFT only)
//   async actualizarFactura(
//     id: number,
//     data: ActualizarFacturaData
//   ): Promise<ActualizarFacturaResponse> {
//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/facturas/${id}`,
//       {
//         method: "PUT",
//         headers: await getAuthHeaders(),
//         body: JSON.stringify(data),
//       }
//     );

//     return handleApiResponse<ActualizarFacturaResponse>(response);
//   },

//   // Emit invoice (DRAFT → EMITTED)
//   async emitirFactura(id: number): Promise<EmitirFacturaResponse> {
//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/facturas/${id}/emit`,
//       {
//         method: "PATCH",
//         headers: await getAuthHeaders(),
//       }
//     );

//     return handleApiResponse<EmitirFacturaResponse>(response);
//   },

//   // Delete invoice (DRAFT only)
//   async eliminarFactura(id: number): Promise<void> {
//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/facturas/${id}`,
//       {
//         method: "DELETE",
//         headers: await getAuthHeaders(),
//       }
//     );

//     return handleApiResponse<void>(response);
//   },

//   // Search cities for delivery address autocomplete
//   async buscarCiudades(query: string): Promise<Ciudad[]> {
//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/search/ciudades?q=${encodeURIComponent(
//         query
//       )}`,
//       {
//         method: "GET",
//         headers: await getAuthHeaders(),
//       }
//     );

//     return handleApiResponse<Ciudad[]>(response);
//   },
// };

// // Hook helpers for React Query keys
// export const useFacturasQueries = () => {
//   return {
//     keys: {
//       all: ["facturas"] as const,
//       lists: () => [...useFacturasQueries().keys.all, "list"] as const,
//       list: (params?: {
//         page?: number;
//         estado?: "DRAFT" | "EMITTED";
//         clienteId?: number;
//         search?: string;
//       }) => [...useFacturasQueries().keys.lists(), params] as const,
//       details: () => [...useFacturasQueries().keys.all, "detail"] as const,
//       detail: (secuencia: number) =>
//         [...useFacturasQueries().keys.details(), secuencia] as const,
//       siguienteNumero: () =>
//         [...useFacturasQueries().keys.all, "siguienteNumero"] as const,
//     },
//   };
// };

// // Utility functions
// export const facturasUtils = {
//   // Get status label in English
//   obtenerEstadoLabel: (estado: "DRAFT" | "EMITTED"): string => {
//     return estado === "DRAFT" ? "Unissued" : "Issued";
//   },

//   // Get payment type label
//   obtenerTipoPagoLabel: (tipo: number): string => {
//     return tipo === 1 ? "Cash" : "Credit";
//   },

//   // Calculate invoice total from items
//   calcularTotalFactura: (factura: Factura): number => {
//     if (!factura.facturau || factura.facturau.length === 0) return 0;

//     return factura.facturau.reduce((total, item) => {
//       const subtotal = Number(item.FUCantidad) * Number(item.FUVrUnitario);
//       const descuento = subtotal * (Number(item.FUDescuento) / 100);
//       const subtotalConDescuento = subtotal - descuento;
//       const iva = Number(item.FUDetalle);
//       return total + subtotalConDescuento + iva;
//     }, 0);
//   },
// };

// export default facturasApi;
