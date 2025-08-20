import { InventoryShell } from "@/components/inventory-shell";
import { LayoutWrapper } from "@/components/layout-wrapper";

export default function Inventory() {
  return (
    <LayoutWrapper pageTitle="Inventory">
      <InventoryShell />
    </LayoutWrapper>
  );
}
