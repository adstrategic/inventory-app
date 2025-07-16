import { DashboardShell } from "@/components/dashboard-shell";
import { VentasShell } from "@/components/ventas-shell";
import { LayoutWrapper } from "@/components/layout-wrapper";

export default function Home() {
  return (
    <LayoutWrapper pageTitle="Sales">
      <VentasShell />
    </LayoutWrapper>
  ); //<VentasShell />;
}
