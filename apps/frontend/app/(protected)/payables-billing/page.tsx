import { LayoutWrapper } from "@/components/layout-wrapper";

import { PayablesDashboard } from "@/features/payables-billing";

export default function PayablesConsultationPage() {
  return (
    <LayoutWrapper pageTitle="Payables Consultation">
      <PayablesDashboard />
    </LayoutWrapper>
  );
}
