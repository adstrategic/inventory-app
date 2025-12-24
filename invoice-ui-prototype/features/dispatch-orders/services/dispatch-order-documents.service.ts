// features/dispatch-orders/services/dispatch-order-documents.service.ts
import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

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

// Function helper to get headers with authentication
async function getAuthHeaders(
  contentType: string = "application/json"
): Promise<HeadersInit> {
  const session = await getSession();

  if (!session?.accessToken) {
    throw new Error("No active session");
  }

  const headers: HeadersInit = {
    Authorization: `Bearer ${session.accessToken}`,
  };

  if (contentType !== "multipart/form-data") {
    headers["Content-Type"] = contentType;
  }

  return headers;
}

// API Functions
export const dispatchOrderDocumentsApi = {
  // Dispatch order with documents (EMITTED -> DISPATCHED)
  async dispatchOrderWithDocuments(
    sequence: number,
    files: File[]
  ): Promise<DispatchOrderResponse> {
    const formData = new FormData();

    files.forEach((file) => {
      formData.append("documents", file);
    });

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${sequence}/dispatch`,
      {
        method: "POST",
        headers: await getAuthHeaders("multipart/form-data"),
        body: formData,
      }
    );

    return handleApiResponse<DispatchOrderResponse>(response);
  },

  // Get all documents for a dispatch order
  async getDispatchOrderDocuments(
    sequence: number
  ): Promise<DocumentsResponse> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${sequence}/documents`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<DocumentsResponse>(response);
  },

  // Get presigned URL for downloading a document
  async getDocumentDownloadUrl(
    documentId: number,
    download: boolean = false
  ): Promise<DocumentDownloadResponse> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/documents/${documentId}/download?download=${
        download ? "true" : "false"
      }`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<DocumentDownloadResponse>(response);
  },

  // Delete a document
  async deleteDocument(documentId: number): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/documents/${documentId}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<void>(response);
  },
};

export default dispatchOrderDocumentsApi;
