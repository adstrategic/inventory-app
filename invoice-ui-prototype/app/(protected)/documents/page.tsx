import { Suspense } from "react";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { DocumentsContent } from "@/features/documents/components/DocumentsContent";
import { LoadingComponent } from "@/components/loading-component";

export default function DocumentsPage() {
  return (
    <LayoutWrapper pageTitle="Documents">
      <Suspense fallback={<LoadingComponent variant="dashboard" />}>
        <DocumentsContent />
      </Suspense>
    </LayoutWrapper>
  );
}







