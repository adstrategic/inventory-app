import { useQuery } from "@tanstack/react-query";
import { movCxpApi } from "../services/mov-cxp-api";

export function useMovimientosCXP(secuencia: number, enabled = true) {
  return useQuery({
    queryKey: ["payableInvoices", "movimientos", secuencia],
    queryFn: () => movCxpApi.getMovimientos(secuencia),
    enabled: enabled && Number.isFinite(secuencia),
  });
}
