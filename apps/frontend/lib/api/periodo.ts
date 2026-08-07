import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "./handleApiResponse";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PeriodoItem {
  mes: number;
  ano: number;
  label: string;
  cerrado: boolean;
}

export interface PeriodoActivo {
  mes: number;
  ano: number;
  label: string;
  cerrado: boolean;
}

export interface PeriodoStatus {
  necesitaCierre: boolean;
  periodoACerrar: { mes: number; ano: number } | null;
  ultimoPeriodoCerrado: { mes: number; ano: number } | null;
}

/**
 * What is still outstanding in a period. Advisory only — none of it blocks the
 * close, since receptions are costed on arrival and a late invoice is
 * recognised in the period it is registered in.
 */
export interface ValidacionPreCierre {
  /** False when there is something worth confirming before closing. */
  valido: boolean;
  /** Legacy zero-cost entries, from before receptions were costed on arrival. */
  entradas: Array<{
    MVId: number;
    MVNroDocumento: string;
    MVCostoPrecio: number;
    MVEsCostoTemporalCero: boolean;
    invcaruni: { CKDescripcion: string };
  }>;
  /** Receptions still awaiting their supplier invoice. */
  packageListsPendientes: Array<{
    PLGId: number;
    PLGNro: string;
    PLGOrgSecuencia: number;
    PLGFechaRecepcion: string;
    proveedor: string;
    purchaseOrderNro: number;
  }>;
  /** Purchase price variance this period absorbed from late invoices. */
  varianzas: {
    valorInventario: number;
    valorGasto: number;
  };
  mensaje?: string;
}

export interface CierreResult {
  kardexCreados: number;
  kardexLotesCreados: number;
  periodoNuevo: { mes: number; ano: number };
}

const jsonHeaders: HeadersInit = { "Content-Type": "application/json" };
const BASE = `${API_BASE_URL}/api/inventario/periodo`;

// ─── API Functions ────────────────────────────────────────────────────────────

export const periodoApi = {
  /** GET /api/inventario/periodo/disponibles */
  async listarDisponibles(): Promise<{ data: PeriodoItem[] }> {
    const response = await apiFetch(`${BASE}/disponibles`, {
      method: "GET",
      headers: jsonHeaders,
    });
    return handleApiResponse<{ data: PeriodoItem[] }>(response);
  },

  /** GET /api/inventario/periodo/activo */
  async getActivo(): Promise<{ data: PeriodoActivo }> {
    const response = await apiFetch(`${BASE}/activo`, {
      method: "GET",
      headers: jsonHeaders,
    });
    return handleApiResponse<{ data: PeriodoActivo }>(response);
  },

  /** POST /api/inventario/periodo/activo */
  async setActivo(mes: number, ano: number): Promise<{ data: PeriodoActivo; message: string }> {
    const response = await apiFetch(`${BASE}/activo`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ mes, ano }),
    });
    return handleApiResponse<{ data: PeriodoActivo; message: string }>(response);
  },

  /** GET /api/inventario/periodo/status */
  async getStatus(): Promise<{ data: PeriodoStatus }> {
    const response = await apiFetch(`${BASE}/status`, {
      method: "GET",
      headers: jsonHeaders,
    });
    return handleApiResponse<{ data: PeriodoStatus }>(response);
  },

  /** GET /api/inventario/periodo/cierre/validar?mes=&ano= */
  async validarCierre(mes: number, ano: number): Promise<{ data: ValidacionPreCierre }> {
    const params = new URLSearchParams({ mes: String(mes), ano: String(ano) });
    const response = await apiFetch(`${BASE}/cierre/validar?${params}`, {
      method: "GET",
      headers: jsonHeaders,
    });
    return handleApiResponse<{ data: ValidacionPreCierre }>(response);
  },

  /** POST /api/inventario/periodo/cierre */
  async cerrarMes(mes: number, ano: number): Promise<{ data: CierreResult; message: string }> {
    const response = await apiFetch(`${BASE}/cierre`, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({ mes, ano }),
    });
    return handleApiResponse<{ data: CierreResult; message: string }>(response);
  },
};
