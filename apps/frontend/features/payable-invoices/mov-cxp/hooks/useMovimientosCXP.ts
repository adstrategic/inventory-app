import { useQuery } from "@tanstack/react-query";
import { movCxpApi } from "../services/mov-cxp-api";
import { usePayableInvoiceQueries } from "../../services/payable-invoice-api";

export function useMovimientosCXP(secuencia: number, enabled = true) {
  const queries = usePayableInvoiceQueries();

  return useQuery({
    queryKey: queries.keys.movimientos(secuencia),
    queryFn: () => movCxpApi.getMovimientos(secuencia),
    enabled: enabled && Number.isFinite(secuencia),
  });
}
