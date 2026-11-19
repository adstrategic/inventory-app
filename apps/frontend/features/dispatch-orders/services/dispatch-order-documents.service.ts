import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
// features/dispatch-orders/services/dispatch-order-documents.service.ts
import handleApiResponse from "@/lib/api/handleApiResponse";


// Types - Updated to match the new unified Document model
export interface DispatchOrderDocument {
  DOCId: number;
  DOCOrganizacionId: string;
  DOCDocumentType: "DISPATCH_ORDER" | "PURCHASE_ORDER" | "INVOICE";
  DOCDocumentId: number;
  DOCFileName: string; // System-generated filename
  DOCOriginalFileName: string; // Original uploaded filename
  DOCFileKey: string;
  DOCFileSize: number;
  DOCMimeType: string;
  DOCUploadedAt: string;
  DOCUploadedBy: string;
}

export interface DocumentsResponse {
  documents: DispatchOrderDocument[];
}

export interface DocumentDownloadResponse {
  url: string;
  fileName: string;
  mimeType: string;
}

export interface DispatchOrderResponse {
  message: string;
  dispatchOrder: any;
  documents: DispatchOrderDocument[];
}

// API Functions
export const dispatchOrderDocumentsApi = {
  // Dispatch order with documents (EMITTED -> DISPATCHED)
  async dispatchOrderWithDocuments(
    sequence: number,
    files: File[],
    skipSignedDocument: boolean = false
  ): Promise<DispatchOrderResponse> {
    const formData = new FormData();

    files.forEach((file) => {
      formData.append("documents", file);
    });
    if (skipSignedDocument) {
      formData.append("skipSignedDocument", "true");
    }

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${sequence}/dispatch`,
      {
        method: "POST",
        body: formData,
      }
    );

    return handleApiResponse<DispatchOrderResponse>(response);
  },

  // Upload the signed document of an order that is already DISPATCHED or INVOICED
  async uploadSignedDocument(
    sequence: number,
    files: File[]
  ): Promise<{ message: string; documents: DispatchOrderDocument[] }> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("documents", file);
    });

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${sequence}/signed-document`,
      {
        method: "POST",
        body: formData,
      }
    );

    return handleApiResponse<{
      message: string;
      documents: DispatchOrderDocument[];
    }>(response);
  },

  // Get all documents for a dispatch order
  async getDispatchOrderDocuments(
    sequence: number
  ): Promise<DocumentsResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${sequence}/documents`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<DocumentsResponse>(response);
  },

  // Get presigned URL for downloading a document
  async getDocumentDownloadUrl(
    documentId: number,
    download: boolean = false
  ): Promise<DocumentDownloadResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/documents/${documentId}/download?download=${
        download ? "true" : "false"
      }`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<DocumentDownloadResponse>(response);
  },

  // Delete a document
  async deleteDocument(documentId: number): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/documents/${documentId}`,
      {
        method: "DELETE",
      }
    );

    return handleApiResponse<void>(response);
  },
};

export default dispatchOrderDocumentsApi;
