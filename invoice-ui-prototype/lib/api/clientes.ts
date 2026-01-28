// // lib/api/clientes.ts
// import { getSession } from "next-auth/react";
// import handleApiResponse from "./handleApiResponse";
// import { Ciudad } from "./geography";
// import { ClientFormData } from "@/features/clients/schemas/client-form-schema";
// import { ActualizarClienteData } from "@/features/clients/schemas/client-form-schema";
// import { Vendedor, VendedoresResponse } from "./vendedores";

// const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// // Tipos - Using Prisma field names
// export interface Cliente {
//   CId: number;
//   COrgSecuencia: number;
//   CNitCedula: string;
//   CRazonSocial: string;
//   CNombreCliente: string;
//   CDireccion: string;
//   CCiudadId: number;
//   CVendedorVId: number;
//   CTelefono1: string;
//   CTelefono2: string | null;
//   CCorreo1: string;
//   CCorreo2: string | null;
//   CDiasParaVencerFactura: number;
//   CRecordatorioPostVencido: number;
//   CFechaIngreso: string;
//   CCupoAutorizado: number;
//   CAbonos: number;
//   creadoOModificado: string;
//   usuario: string;
//   ciudad: Ciudad;
//   vendedor?: Vendedor;
// }

// export interface PedidoReciente {
//   id: number;
//   fecha: string;
//   totalItems: number;
//   valor: number;
//   estado: string;
// }

// export interface FacturaReciente {
//   id: number;
//   fecha: string;
//   totalItems: number;
//   estado: string;
// }

// export interface ClientesResponse {
//   data: Cliente[];
//   pagination: {
//     page: number;
//     limit: number;
//     totalItems: number;
//     totalPages: number;
//   };
// }

// // Función helper para obtener headers con autenticación
// async function getAuthHeaders(): Promise<HeadersInit> {
//   const session = await getSession();

//   if (!session?.accessToken) {
//     throw new Error("No hay sesión activa");
//   }

//   return {
//     "Content-Type": "application/json",
//     Authorization: `Bearer ${session.accessToken}`,
//   };
// }

// // API Functions
// export const clientesApi = {
//   // Obtener todos los clientes con paginación y búsqueda
//   async obtenerClientes(params?: {
//     page?: number;
//     limit?: number;
//     search?: string;
//   }): Promise<ClientesResponse> {
//     const searchParams = new URLSearchParams();

//     if (params?.page) searchParams.set("page", params.page.toString());
//     if (params?.limit) searchParams.set("limit", params.limit.toString());
//     if (params?.search) searchParams.set("search", params.search);

//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/clientes?${searchParams}`,
//       {
//         method: "GET",
//         headers: await getAuthHeaders(),
//       }
//     );

//     return handleApiResponse<ClientesResponse>(response);
//   },

//   // Obtener cliente por secuencia
//   async obtenerCliente(secuencia: number): Promise<Cliente> {
//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/clientes/${secuencia}`,
//       {
//         method: "GET",
//         headers: await getAuthHeaders(),
//       }
//     );

//     return handleApiResponse<Cliente>(response);
//   },

//   // Crear nuevo cliente
//   async crearCliente(data: ClientFormData): Promise<Cliente> {
//     const response = await fetch(`${API_BASE_URL}/api/inventario/clientes`, {
//       method: "POST",
//       headers: await getAuthHeaders(),
//       body: JSON.stringify(data),
//     });

//     return handleApiResponse<Cliente>(response);
//   },

//   // Actualizar cliente
//   // Supports partial updates (PATCH) - only sends changed fields
//   async actualizarCliente(
//     id: number,
//     data: ActualizarClienteData
//   ): Promise<Cliente> {
//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/clientes/${id}`,
//       {
//         method: "PATCH",
//         headers: await getAuthHeaders(),
//         body: JSON.stringify(data),
//       }
//     );

//     return handleApiResponse<Cliente>(response);
//   },

//   // Eliminar cliente
//   async eliminarCliente(id: number): Promise<{ message: string }> {
//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/clientes/${id}`,
//       {
//         method: "DELETE",
//         headers: await getAuthHeaders(),
//       }
//     );

//     return handleApiResponse<{ message: string }>(response);
//   },

//   // Buscar ciudades para autocompletado
//   async buscarCiudades(query: string): Promise<Ciudad[]> {
//     if (!query || query.length < 2) {
//       return [];
//     }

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

//   // Buscar vendedores para autocompletado
//   async buscarVendedores(query?: string): Promise<Vendedor[]> {
//     const searchParams = new URLSearchParams();
//     if (query) searchParams.set("q", query);

//     const response = await fetch(
//       `${API_BASE_URL}/api/inventario/clientes/search/vendedores?${searchParams}`,
//       {
//         method: "GET",
//         headers: await getAuthHeaders(),
//       }
//     );

//     return handleApiResponse<Vendedor[]>(response);
//   },
// };

// // Hook personalizado para usar con React Query/SWR
// export const useClientesQueries = () => {
//   return {
//     // Claves para React Query
//     keys: {
//       all: ["clientes"] as const,
//       lists: () => [...useClientesQueries().keys.all, "list"] as const,
//       list: (params: { page?: number; limit?: number; search?: string }) =>
//         [...useClientesQueries().keys.lists(), params] as const,
//       details: () => [...useClientesQueries().keys.all, "detail"] as const,
//       detail: (secuencia: number) =>
//         [...useClientesQueries().keys.details(), secuencia] as const,
//       detailBySequence: (secuencia: number) =>
//         [
//           ...useClientesQueries().keys.details(),
//           "sequence",
//           secuencia,
//         ] as const,
//       ciudades: (query: string) => ["ciudades", query] as const,
//       vendedores: (query?: string) => ["vendedores", query || "all"] as const,
//     },
//   };
// };

// // Funciones utilitarias
// export const clientesUtils = {
//   // Formatear número de teléfono para mostrar
//   formatearTelefono: (telefono: string): string => {
//     const cleaned = telefono.replace(/\D/g, "");
//     if (cleaned.length === 10) {
//       return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(
//         6
//       )}`;
//     }
//     return telefono;
//   },

//   // Validar número de teléfono
//   validarTelefono: (telefono: string): boolean => {
//     const cleaned = telefono.replace(/\D/g, "");
//     return cleaned.length >= 7 && cleaned.length <= 11;
//   },

//   // Validar NIT/Cédula
//   validarNitCedula: (nitCedula: string): boolean => {
//     const cleaned = nitCedula.replace(/\D/g, "");
//     return cleaned.length >= 7 && cleaned.length <= 15;
//   },

//   // Formatear NIT/Cédula para mostrar
//   formatearNitCedula: (nitCedula: string): string => {
//     const cleaned = nitCedula.replace(/\D/g, "");
//     if (cleaned.length >= 8) {
//       return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
//     }
//     return nitCedula;
//   },

//   // Formatear fecha
//   formatearFecha: (fecha: string): string => {
//     return new Date(fecha).toLocaleDateString("es-CO", {
//       year: "numeric",
//       month: "long",
//       day: "numeric",
//     });
//   },

//   // Formatear moneda
//   formatearMoneda: (valor: number): string => {
//     return new Intl.NumberFormat("es-CO", {
//       style: "currency",
//       currency: "COP",
//       minimumFractionDigits: 0,
//     }).format(valor);
//   },

//   // Calcular cupo disponible
//   calcularCupoDisponible: (cupoAutorizado: number, abonos: number): number => {
//     return cupoAutorizado - abonos;
//   },

//   // Obtener estado del cupo
//   obtenerEstadoCupo: (
//     cupoAutorizado: number,
//     abonos: number
//   ): {
//     porcentaje: number;
//     estado: "disponible" | "medio" | "agotado";
//     color: string;
//   } => {
//     const cupoDisponible = cupoAutorizado - abonos;
//     const porcentaje =
//       cupoAutorizado > 0 ? (cupoDisponible / cupoAutorizado) * 100 : 100;

//     let estado: "disponible" | "medio" | "agotado";
//     let color: string;

//     if (porcentaje > 50) {
//       estado = "disponible";
//       color = "text-green-600";
//     } else if (porcentaje > 20) {
//       estado = "medio";
//       color = "text-yellow-600";
//     } else {
//       estado = "agotado";
//       color = "text-red-600";
//     }

//     return { porcentaje, estado, color };
//   },

//   // Validar email
//   validarEmail: (email: string): boolean => {
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return emailRegex.test(email);
//   },

//   // Generar próxima fecha de vencimiento
//   calcularFechaVencimiento: (diasParaVencer: number): Date => {
//     const fecha = new Date();
//     fecha.setDate(fecha.getDate() + diasParaVencer);
//     return fecha;
//   },

//   // Obtener días hasta vencimiento
//   diasHastaVencimiento: (fechaVencimiento: string): number => {
//     const hoy = new Date();
//     const vencimiento = new Date(fechaVencimiento);
//     const diferencia = vencimiento.getTime() - hoy.getTime();
//     return Math.ceil(diferencia / (1000 * 3600 * 24));
//   },

//   // Obtener estado de la factura por días de vencimiento
//   obtenerEstadoFactura: (
//     diasHastaVencimiento: number
//   ): {
//     estado: "vigente" | "proximo" | "vencido";
//     color: string;
//     mensaje: string;
//   } => {
//     if (diasHastaVencimiento > 7) {
//       return {
//         estado: "vigente",
//         color: "text-green-600",
//         mensaje: "Vigente",
//       };
//     } else if (diasHastaVencimiento > 0) {
//       return {
//         estado: "proximo",
//         color: "text-yellow-600",
//         mensaje: `Vence en ${diasHastaVencimiento} días`,
//       };
//     } else {
//       return {
//         estado: "vencido",
//         color: "text-red-600",
//         mensaje: `Vencido hace ${Math.abs(diasHastaVencimiento)} días`,
//       };
//     }
//   },
// };

// export default clientesApi;
