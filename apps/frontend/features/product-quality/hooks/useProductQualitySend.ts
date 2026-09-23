import { useMutation } from "@tanstack/react-query";
import { productQualityApi } from "../services/product-quality.services";
import type {
  ProductQualityReportPayload,
  SendProductQualityPayload,
} from "../types";

export function useSendProductQuality() {
  return useMutation({
    mutationFn: (payload: SendProductQualityPayload) =>
      productQualityApi.sendReport(payload),
  });
}

export function useDownloadProductQuality() {
  return useMutation({
    mutationFn: (payload: ProductQualityReportPayload) =>
      productQualityApi.downloadReport(payload),
  });
}
