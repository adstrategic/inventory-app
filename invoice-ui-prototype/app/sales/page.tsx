import { DashboardShell } from "@/components/dashboard-shell";
import { SalesShell } from "@/components/sales-shell";
import { LayoutWrapper } from "@/components/layout-wrapper";

export default function Home() {
  return (
    <LayoutWrapper pageTitle="Sales">
      <SalesShell />
    </LayoutWrapper>
  ); // <SalesShell />;
}
