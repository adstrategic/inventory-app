"use client";

import { useState } from "react";
import { Download, Trash2, FileText, Image, File, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDocumentDownloadUrl, useDeleteDocument } from "../hooks/useDispatchOrderDocuments";
import type { DispatchOrderDocument } from "../services/dispatch-order-documents.service";
import { useToast } from "@/hooks/use-toast";

interface DispatchOrderDocumentListProps {
  documents: DispatchOrderDocument[];
  dispatchOrderSequence: number;
  onDocumentDeleted?: () => void;
}

export function DispatchOrderDocumentList({
  documents,
  dispatchOrderSequence,
  onDocumentDeleted,
}: DispatchOrderDocumentListProps) {
  const { toast } = useToast();
  const [documentToDelete, setDocumentToDelete] = useState<number | null>(null);
  
  const downloadMutation = useDocumentDownloadUrl();
  const deleteMutation = useDeleteDocument();

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType === "application/pdf") {
      return <FileText className="h-5 w-5 text-red-500" />;
    }
    if (mimeType.startsWith("image/")) {
      return <Image className="h-5 w-5 text-blue-500" />;
    }
    return <File className="h-5 w-5 text-gray-500" />;
  };

  const handleDownload = async (documentId: number) => {
    try {
      const result = await downloadMutation.mutateAsync(documentId);
      // Open the presigned URL in a new tab
      window.open(result.url, "_blank");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error downloading document",
        description: error.message || "Failed to download document",
      });
    }
  };

  const handleDelete = async () => {
    if (!documentToDelete) return;

    try {
      await deleteMutation.mutateAsync({
        documentId: documentToDelete,
        dispatchOrderSequence,
      });
      toast({
        title: "Document deleted",
        description: "The document has been deleted successfully",
      });
      setDocumentToDelete(null);
      onDocumentDeleted?.();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error deleting document",
        description: error.message || "Failed to delete document",
      });
    }
  };

  if (documents.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p>No documents uploaded yet</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-2">
        {documents.map((doc) => (
          <Card key={doc.DODId}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {getFileIcon(doc.DODMimeType)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {doc.DODFileName}
                    </p>
                    <div className="flex gap-4 text-xs text-gray-500">
                      <span>{formatFileSize(doc.DODFileSize)}</span>
                      <span>Uploaded {formatDate(doc.DODUploadedAt)}</span>
                      <span>By {doc.DODUploadedBy}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(doc.DODId)}
                    disabled={downloadMutation.isPending}
                  >
                    {downloadMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setDocumentToDelete(doc.DODId)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog
        open={documentToDelete !== null}
        onOpenChange={(open) => !open && setDocumentToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Document</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this document? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}



