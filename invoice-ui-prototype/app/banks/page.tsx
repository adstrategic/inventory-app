import { LayoutWrapper } from "@/components/layout-wrapper";
import { SuspenseFallback } from "@/components/loading-component";
import { BankContent } from "@/features/banks";
import { Suspense } from "react";

export default function BanksPage() {
  return (
    <LayoutWrapper pageTitle="Banks">
      <Suspense fallback={<SuspenseFallback />}>
        <BankContent />
      </Suspense>
    </LayoutWrapper>
  );
}
