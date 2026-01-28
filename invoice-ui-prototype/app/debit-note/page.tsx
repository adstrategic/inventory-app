import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { DebitNoteContent } from "@/features/debit-notes";
import { Suspense } from "react";

export default function DebitNotePage() {
  return (
    <LayoutWrapper pageTitle="Debit Notes">
      <Suspense fallback={<SuspenseFallback />}>
        <DebitNoteContent />
      </Suspense>
    </LayoutWrapper>
  );
}
