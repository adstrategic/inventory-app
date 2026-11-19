"use client";

import { AlertTriangle, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/** True when the order is past dispatch and no signed document has been uploaded. */
export function isSignedDocumentMissing(order: {
  DOGEstado: string;
  hasSignedDocument?: boolean;
}): boolean {
  return (
    (order.DOGEstado === "DISPATCHED" || order.DOGEstado === "INVOICED") &&
    order.hasSignedDocument === false
  );
}

/** Compact badge for the dispatch orders list. */
export function SignedDocumentMissingBadge() {
  return (
    <Badge
      variant="outline"
      className="border-amber-500 bg-amber-50 text-amber-700"
      title="The signed dispatch order document has not been uploaded yet"
    >
      <AlertTriangle className="mr-1 h-3 w-3" />
      Signed document missing
    </Badge>
  );
}

/** Reminder for the details page, with the upload action. */
export function SignedDocumentReminder({
  onUpload,
}: {
  onUpload: () => void;
}) {
  return (
    <div className="mt-4 flex flex-col gap-3 rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-900 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-medium">Signed document missing</p>
          <p className="text-sm">
            The signed dispatch order document has not been uploaded yet.
            Please upload it as proof of delivery.
          </p>
        </div>
      </div>
      <Button type="button" variant="outline" onClick={onUpload}>
        <Upload className="mr-2 h-4 w-4" />
        Upload signed document
      </Button>
    </div>
  );
}
