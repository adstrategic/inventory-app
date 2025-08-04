import { CatalogoContent } from "@/components/catalog/catalog-content";
import { InventarioContent } from "@/components/inventario-content";
import { InventarioShell } from "@/components/inventario-shell";
import { LayoutWrapper } from "@/components/layout-wrapper";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Inventario() {
  return (
    //<InventarioShell />
    <LayoutWrapper pageTitle="Inventory">
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex flex-col overflow-auto">
          <Tabs defaultValue="resumen" className="px-4">
            <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
              <TabsTrigger
                value="resumen"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
              >
                Executive Summary
              </TabsTrigger>
              <TabsTrigger
                value="operaciones"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
              >
                Operations by Country
              </TabsTrigger>
              <TabsTrigger
                value="financiero"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:bg-transparent px-4 py-2"
              >
                Financial Flow
              </TabsTrigger>
            </TabsList>

            <TabsContent value="resumen" className="mt-4">
              <InventarioShell />
            </TabsContent>

            <TabsContent value="operaciones" className="mt-4">
              <CatalogoContent />
            </TabsContent>

            <TabsContent value="financiero" className="mt-4"></TabsContent>
          </Tabs>
        </div>
      </div>
    </LayoutWrapper>
  );
}
