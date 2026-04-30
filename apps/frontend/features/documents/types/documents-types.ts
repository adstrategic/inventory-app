/**
 * Document types supported by the system
 */
export type DocumentType = "dispatch-order" | "purchase-order" | "invoice";

/**
 * Document metadata from server
 */
export interface Document {
  DOCId: number;
  DOCOrganizacionId: string;
  DOCDocumentType: "DISPATCH_ORDER" | "PURCHASE_ORDER" | "INVOICE";
  DOCDocumentId: number;
  DOCFileName: string;
  DOCOriginalFileName: string;
  DOCFileKey: string;
  DOCFileSize: number;
  DOCMimeType: string;
  DOCUploadedAt: string;
  DOCUploadedBy: string;
}

/**
 * Response for listing documents grouped by parent document
 */
export interface DocumentsGroupedResponse {
  documents: Array<{
    sequence: number;
    number: number;
    clientName?: string;
    supplierName?: string;
    date: string;
    documentCount: number;
  }>;
  total: number;
  page: number;
  limit: number;
}

/**
 * Response for listing documents for a specific document
 */
export interface DocumentsForDocumentResponse {
  documents: Document[];
}

/**
 * Response for document download URL
 */
export interface DocumentDownloadResponse {
  url: string;
  fileName: string;
  mimeType: string;
}

/**
 * Pagination info
 */
export interface PaginationInfo {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}


























