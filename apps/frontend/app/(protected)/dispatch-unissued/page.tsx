import { LayoutWrapper } from "@/components/layout-wrapper";
import { DispatchUnissuedContent } from "@/components/dispatch-unissued-content";
export default function DispatchUnissuedPage() {
  return (
    <LayoutWrapper pageTitle="Unissued Dispatches">
      <DispatchUnissuedContent />
    </LayoutWrapper>
  );
}
