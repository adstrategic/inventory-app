import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
// features/documents/services/documents-api.ts
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  DocumentType,
  DocumentsGroupedResponse,
  DocumentsForDocumentResponse,
  DocumentDownloadResponse,
} from "../types/documents-types";


// API Functions
export const documentsApi = {
  // List documents grouped by parent document (for main listing page)
  async listDocumentsByType(
    type: DocumentType,
    page: number = 1,
    limit: number = 50
  ): Promise<DocumentsGroupedResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/documents/${type}?page=${page}&limit=${limit}`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<DocumentsGroupedResponse>(response);
  },

  // List all documents for a specific document
  async listDocumentsForDocument(
    type: DocumentType,
    sequence: number
  ): Promise<DocumentsForDocumentResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/documents/${type}/${sequence}`,
      {
        method: "GET",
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

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/documents/${type}/${sequence}`,
      {
        method: "POST",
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
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/documents/${documentId}/download?download=${download}`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<DocumentDownloadResponse>(response);
  },

  // Delete a document
  async deleteDocument(documentId: number): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/documents/${documentId}`,
      {
        method: "DELETE",
      }
    );

    return handleApiResponse<void>(response);
  },
};

export default documentsApi;


























