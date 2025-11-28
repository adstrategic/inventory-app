// features/dispatch-orders/hooks/useDispatchOrderDocuments.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  dispatchOrderDocumentsApi,
  type DispatchOrderDocument,
} from "../services/dispatch-order-documents.service";
import { useDispatchOrderQueries } from "../services/dispatch-order-api";

// Hook to get documents for a dispatch order
export function useDispatchOrderDocuments(
  sequence: number,
  enabled: boolean = true
) {
  const queries = useDispatchOrderQueries();

  return useQuery({
    queryKey: [...queries.keys.detail(sequence), "documents"],
    queryFn: () =>
      dispatchOrderDocumentsApi.getDispatchOrderDocuments(sequence),
    enabled: enabled && !!sequence,
  });
}

// Hook to dispatch order with documents (EMITTED -> DISPATCHED)
export function useDispatchOrder() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: ({ sequence, files }: { sequence: number; files: File[] }) =>
      dispatchOrderDocumentsApi.dispatchOrderWithDocuments(sequence, files),
    onSuccess: (data, variables) => {
      // Invalidate dispatch order detail and documents
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.sequence),
      });
      queryClient.invalidateQueries({
        queryKey: [...queries.keys.detail(variables.sequence), "documents"],
      });
      // Invalidate lists to update status
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook to get document download URL
export function useDocumentDownloadUrl() {
  return useMutation({
    mutationFn: (documentId: number) =>
      dispatchOrderDocumentsApi.getDocumentDownloadUrl(documentId),
  });
}

// Hook to delete a document
export function useDeleteDocument() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: ({
      documentId,
      dispatchOrderSequence,
    }: {
      documentId: number;
      dispatchOrderSequence: number;
    }) => dispatchOrderDocumentsApi.deleteDocument(documentId),
    onSuccess: (data, variables) => {
      // Invalidate documents list for the dispatch order
      queryClient.invalidateQueries({
        queryKey: [
          ...queries.keys.detail(variables.dispatchOrderSequence),
          "documents",
        ],
      });
      // Also invalidate the dispatch order detail
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.dispatchOrderSequence),
      });
    },
  });
}
