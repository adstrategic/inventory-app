import { InventoryShell } from "@/components/inventory-shell";
import InventoryDashboard from "@/components/inventory/InventoryDashboard";
import { LayoutWrapper } from "@/components/layout-wrapper";

export default function Inventory() {
  return (
    <LayoutWrapper pageTitle="Inventory">
      <InventoryDashboard />
    </LayoutWrapper>
  );
}
