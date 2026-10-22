import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  leadGenerationApi,
  useLeadGenerationQueries,
} from "../services/lead-generation.services";
import type {
  SaveLeadGenCatalogPayload,
  SendPriceListPayload,
} from "../types/server-types";

export function useLeadGenerationCatalog() {
  const queries = useLeadGenerationQueries();

  return useQuery({
    queryKey: queries.keys.catalog(),
    queryFn: () => leadGenerationApi.getCatalog(),
  });
}

export function useSaveLeadGenerationCatalog() {
  const queryClient = useQueryClient();
  const queries = useLeadGenerationQueries();

  return useMutation({
    mutationFn: (payload: SaveLeadGenCatalogPayload) =>
      leadGenerationApi.saveCatalog(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.all });
    },
  });
}

export function useSendPriceList() {
  return useMutation({
    mutationFn: (payload: SendPriceListPayload) =>
      leadGenerationApi.sendPriceList(payload),
  });
}

export function useDownloadPriceList() {
  return useMutation({
    mutationFn: (payload: SendPriceListPayload) =>
      leadGenerationApi.downloadPriceList(payload),
  });
}
