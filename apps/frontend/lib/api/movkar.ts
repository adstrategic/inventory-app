import { API_BASE_URL, apiFetch } from "@/lib/api-fetch";
import handleApiResponse from "./handleApiResponse";

export interface MovkarItem {
  MVId: number;
  MVFecha: string;
  MVNroDocumento: string;
  MVLote: number;
  MVLoteNroDocumento: string | null;
  MVCantidad: number;
  MVCostoSalida: number;
  MVCostoUltimo: number;
  MVCostoPrecio?: number | null;
  MVEsCostoTemporalCero?: boolean;
  tmovkar: {
    TDescripcion: string;
    TTipo: number;
    TClase: number;
  };
  invcaruni: {
    CKDescripcion: string;
    CKCodigo: number;
  };
  mproved: {
    MPDescripcion: string;
  } | null;
  cltemae: {
    CNombreCliente: string;
  } | null;
  dashboardTransac: string;
  dashboardType: number;
  dashboardClass: number;
  dashboardPartner: string;
  dashboardNrDoc: string;
  dashboardPurchaseOrInvoiceRef: string;
  dashboardLastCost: number;
  dashboardSalePrice: number;
}

export interface MovkarListResponse {
  data: MovkarItem[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface MovkarListQuery {
  page?: number;
  limit?: number;
  search?: string;
  tipoMovimiento?: number;
  nroDocumento?: number;
  kardexLoteId?: number;
  invcaruniId?: number;
  fechaInicio?: string;
  fechaFin?: string;
  group?: string;
  country?: string;
}

export const movkarApi = {
  async getMovimientos(params?: MovkarListQuery): Promise<MovkarListResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.search) searchParams.set("search", params.search);
    if (params?.tipoMovimiento) {
      searchParams.set("tipoMovimiento", String(params.tipoMovimiento));
    }
    if (params?.nroDocumento) {
      searchParams.set("nroDocumento", String(params.nroDocumento));
    }
    if (params?.kardexLoteId) {
      searchParams.set("kardexLoteId", String(params.kardexLoteId));
    }
    if (params?.invcaruniId) {
      searchParams.set("invcaruniId", String(params.invcaruniId));
    }
    if (params?.fechaInicio) {
      searchParams.set("fechaInicio", params.fechaInicio);
    }
    if (params?.fechaFin) {
      searchParams.set("fechaFin", params.fechaFin);
    }
    if (params?.group && params.group !== "All") {
      searchParams.set("group", params.group);
    }
    if (params?.country && params.country !== "All") {
      searchParams.set("country", params.country);
    }

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/movkar?${searchParams.toString()}`,
      {
        method: "GET",
      },
    );

    return handleApiResponse<MovkarListResponse>(response);
  },
};
