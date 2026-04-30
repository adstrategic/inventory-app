import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { ClientsContent } from "@/features/clients";
import { Suspense } from "react";

export default function ClientsPage() {
  return (
    <LayoutWrapper pageTitle="Clients">
      <Suspense fallback={<SuspenseFallback />}>
        <ClientsContent />
      </Suspense>
    </LayoutWrapper>
  );
}
