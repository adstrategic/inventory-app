"use client";

import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { priceLabel, type PriceConfig, type PreviewTab, type SelectedProduct } from "../types";
import { ProductThumb } from "./SelectedProductRow";

interface EmailPreviewDialogProps {
  open: boolean;
  preview: PreviewTab | null;
  items: SelectedProduct[];
  productPrices: Record<number, PriceConfig>;
  onOpenChange: (open: boolean) => void;
  onTabChange: (tab: PreviewTab) => void;
}

export function EmailPreviewDialog({
  open,
  preview,
  items,
  productPrices,
  onOpenChange,
  onTabChange,
}: EmailPreviewDialogProps) {
  const activeTab: PreviewTab = preview ?? "intro";

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onOpenChange(false);
      }}
    >
      <DialogContent className="max-h-[92vh] max-w-lg overflow-y-auto p-0">
        <DialogHeader className="border-b px-5 py-4">
          <DialogTitle className="sr-only">Email preview</DialogTitle>
          <img
            src="/logo-cima.png"
            alt="CIMA Produce Inc."
            className="h-auto w-[100px]"
            width={100}
            height={75}
          />
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(value) => {
            if (value === "intro" || value === "prices") onTabChange(value);
          }}
          className="px-5"
        >
          <TabsList className="h-auto w-full justify-start gap-4 rounded-none border-b bg-transparent p-0">
            <TabsTrigger
              value="intro"
              className="rounded-none border-b-2 border-transparent px-1 pb-3 pt-2 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              Presentation
            </TabsTrigger>
            <TabsTrigger
              value="prices"
              className="rounded-none border-b-2 border-transparent px-1 pb-3 pt-2 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              Price update
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="m-5 rounded-lg border bg-muted/20 p-6">
          <img
            src="/logo-cima.png"
            alt="CIMA Produce Inc."
            className="mb-4 h-auto w-[140px]"
            width={140}
            height={105}
          />
          <h2 className="mt-2 max-w-sm font-serif text-2xl font-normal leading-tight text-foreground">
            {activeTab === "intro"
              ? "Wholesale Tahiti Lime & fresh produce — available for your warehouse"
              : "Today's wholesale price update"}
          </h2>
          <p className="mt-4 text-sm text-muted-foreground">Hello,</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {activeTab === "intro"
              ? "We are CIMA Produce Inc., a leading wholesale supplier of Tahiti Lime and fresh produce. With more than 8 years in the North American market, we deliver certified quality from the field to your warehouse. We are available and ready to quote your next order."
              : "Here are today's reference prices for our available produce. Prices are for wholesale and may vary by volume, size, and destination — contact us for a firm quote."}
          </p>
          {activeTab === "prices" && (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Fob Doral, Fl
            </p>
          )}

          {activeTab === "intro" && (
            <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
              <li>• Year-round Tahiti Lime & Plantains; seasonal citrus, onions & carrots</li>
              <li>• Certified (USDA, GlobalGAP, PGFS, SMETA)</li>
              <li>• Serving the US & Canada from Doral, Florida</li>
            </ul>
          )}

          {activeTab === "prices" && (
            <div className="my-5 divide-y border-y">
              {items.length === 0 ? (
                <p className="py-4 text-xs text-muted-foreground">
                  No products selected.
                </p>
              ) : (
                items.map((item) => {
                  const qty = item.quantity.trim();
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 py-2.5"
                    >
                      <ProductThumb product={item} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm">
                          {item.name}
                        </span>
                        {qty ? (
                          <span className="block truncate text-xs text-muted-foreground">
                            {qty} boxes/pallets
                          </span>
                        ) : null}
                      </span>
                      <strong className="text-xs font-semibold text-primary">
                        {priceLabel(productPrices[item.id])}
                      </strong>
                    </div>
                  );
                })
              )}
            </div>
          )}

          <Button type="button" size="sm" className="mt-5">
            {activeTab === "intro"
              ? "Learn more about us"
              : "View full catalog"}
            <ArrowDown className="ml-1.5 h-3.5 w-3.5" />
          </Button>

          <p className="mt-7 text-sm text-muted-foreground">
            Best regards,
            <br />
            <strong className="text-foreground">The CIMA team</strong>
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            sales@cimaproduceinc.com · +1 786 641 3347
            <br />
            cimaproduceinc.com
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
