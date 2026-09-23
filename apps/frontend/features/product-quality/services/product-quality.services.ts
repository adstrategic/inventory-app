import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  ProductQualityReportPayload,
  SendProductQualityPayload,
  SendProductQualityResponse,
} from "../types";

function safeFilename(lot: string): string {
  const safe = lot.replace(/[^a-zA-Z0-9_-]/g, "-") || "report";
  return `product-quality-${safe}.pdf`;
}

export const productQualityApi = {
  async sendReport(
    payload: SendProductQualityPayload,
  ): Promise<SendProductQualityResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/product-quality/send`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
    return handleApiResponse<SendProductQualityResponse>(response);
  },

  async downloadReport(payload: ProductQualityReportPayload): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/product-quality/download`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        message: "Error downloading PDF",
      }));
      throw new Error(error.message || "Error downloading PDF");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safeFilename(payload.lot);
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
};
