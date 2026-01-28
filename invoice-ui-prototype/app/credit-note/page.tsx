import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { CreditNoteContent } from "@/features/credit-notes";
import { Suspense } from "react";

export default function CreditNotePage() {
  return (
    <LayoutWrapper pageTitle="Credit Notes">
      <Suspense fallback={<SuspenseFallback />}>
        <CreditNoteContent />
      </Suspense>
    </LayoutWrapper>
  );
}
