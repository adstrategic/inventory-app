import { Suspense } from "react";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { PayableInvoicesContent } from "@/features/payable-invoices";
import { LoadingComponent } from "@/components/loading-component";

export default function AccountsPayablePage() {
  return (
    <LayoutWrapper pageTitle="Accounts Payable">
      <Suspense fallback={<LoadingComponent variant="dashboard" />}>
        <PayableInvoicesContent />
      </Suspense>
    </LayoutWrapper>
  );
}
