// features/documents/services/documents-api.ts
import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  DocumentType,
  DocumentsGroupedResponse,
  DocumentsForDocumentResponse,
  DocumentDownloadResponse,
} from "../types/documents-types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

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
export const documentsApi = {
  // List documents grouped by parent document (for main listing page)
  async listDocumentsByType(
    type: DocumentType,
    page: number = 1,
    limit: number = 50
  ): Promise<DocumentsGroupedResponse> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/documents/${type}?page=${page}&limit=${limit}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<DocumentsGroupedResponse>(response);
  },

  // List all documents for a specific document
  async listDocumentsForDocument(
    type: DocumentType,
    sequence: number
  ): Promise<DocumentsForDocumentResponse> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/documents/${type}/${sequence}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<DocumentsForDocumentResponse>(response);
  },

  // Upload documents for a specific document
  async uploadDocument(
    type: DocumentType,
    sequence: number,
    files: File[]
  ): Promise<{ message: string; documents: any[] }> {
    const formData = new FormData();

    files.forEach((file) => {
      formData.append("documents", file);
    });

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/documents/${type}/${sequence}`,
      {
        method: "POST",
        headers: await getAuthHeaders("multipart/form-data"),
        body: formData,
      }
    );

    return handleApiResponse<{ message: string; documents: any[] }>(response);
  },

  // Get presigned URL for downloading a document
  async getDocumentDownloadUrl(
    documentId: number,
    download: boolean = false
  ): Promise<DocumentDownloadResponse> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/documents/${documentId}/download?download=${download}`,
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
      `${API_BASE_URL}/api/inventario/documents/${documentId}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<void>(response);
  },
};

export default documentsApi;


























