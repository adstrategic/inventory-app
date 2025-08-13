import { CatalogContent } from "@/components/catalog-content";
import { InventoryContent } from "@/components/inventory-content";
import { InventoryShell } from "@/components/inventory-shell";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BranchesContent } from "@/components/branches-content";
export default function Inventory() {
  return (
    //<InventoryShell />
    <LayoutWrapper pageTitle="Inventory">
      <InventoryShell />
    </LayoutWrapper>
  );
}
