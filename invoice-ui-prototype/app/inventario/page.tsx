import { InventarioContent } from "@/components/inventario-content";
import { InventarioShell } from "@/components/inventario-shell";
import { LayoutWrapper } from "@/components/layout-wrapper";

export default function Inventario() {
  return (
    //<InventarioShell />
    <LayoutWrapper pageTitle="Inventory">
      <InventarioShell />
    </LayoutWrapper>
  );
}
