"use client";

import { useEffect, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { usePurchaseOrders } from "@/features/purchase-orders/hooks/usePurchaseOrders";
import {
  liquidationApi,
  useLiquidationQueries,
} from "../services/liquidation-api";

/**
 * MAIN purchase orders — the only ones that can be liquidated. This wraps the
 * purchase-orders list query with `tipo` pinned instead of adding a second
 * endpoint; the backend list already supports the filter.
 *
 * Drafts are excluded rather than issued orders being singled out, so any
 * status added later shows up here without another change: a draft has no
 * receptions or invoices, so it has nothing to liquidate.
 */
export function useLiquidationOrders(params?: {
  page?: number;
  search?: string;
  enabled?: boolean;
}) {
  return usePurchaseOrders({
    ...params,
    tipo: "MAIN",
    estadoExcluido: "DRAFT",
  });
}

/** Liquidation figures as JSON (totals shown alongside the document). */
export function useLiquidation(secuencia: number, enabled = true) {
  const queries = useLiquidationQueries();
  return useQuery({
    queryKey: queries.keys.detail(secuencia),
    queryFn: () => liquidationApi.get(secuencia),
    enabled: enabled && Number.isFinite(secuencia),
  });
}

/**
 * Fetches the liquidation PDF and exposes it as an object URL for an <iframe>.
 * The URL is created from the cached Blob and revoked whenever it changes or
 * the component unmounts, so no blob: handles are leaked.
 */
export function useLiquidationPdfUrl(secuencia: number, enabled = true) {
  const queries = useLiquidationQueries();
  const query = useQuery({
    queryKey: queries.keys.document(secuencia),
    queryFn: () => liquidationApi.fetchPdfBlob(secuencia),
    enabled: enabled && Number.isFinite(secuencia),
    // The document is derived from invoices and sales that change rarely during
    // a session, and re-rendering it is expensive (Puppeteer).
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const [url, setUrl] = useState<string | null>(null);
  const blob = query.data;

  useEffect(() => {
    if (!blob) {
      setUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [blob]);

  return { ...query, url };
}

export function useDownloadLiquidationPdf() {
  return useMutation({
    mutationFn: (secuencia: number) => liquidationApi.downloadPdf(secuencia),
  });
}

/**
 * Saves the liquidation note and refreshes the derived views: the detail query
 * gets the returned figures, and the cached PDF is invalidated so it re-renders
 * with the new note the next time it's shown.
 */
export function useSaveLiquidationNotes(secuencia: number) {
  const queries = useLiquidationQueries();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notes: string) => liquidationApi.saveNotes(secuencia, notes),
    onSuccess: (data) => {
      queryClient.setQueryData(queries.keys.detail(secuencia), data);
      queryClient.invalidateQueries({
        queryKey: queries.keys.document(secuencia),
      });
    },
  });
}
