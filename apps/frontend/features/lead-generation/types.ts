import type { Producto } from "@/features/products";
import type {
  LeadGenItemServer,
  LeadServer,
  SaveLeadGenCatalogPayload,
} from "./types/server-types";

export type PriceMode = "fixed" | "range";

export type PriceConfig = {
  mode: PriceMode;
  fixed: string;
  min: string;
  max: string;
};

export type Recipient = {
  id: number;
  email: string;
  label: string;
  active: boolean;
};

export function mapLeadToRecipient(lead: LeadServer): Recipient {
  return {
    id: lead.LDId,
    email: lead.LDEmail,
    label: lead.LDCompanyName,
    active: lead.LDActivo,
  };
}

export type PreviewTab = "intro" | "prices";

export type SelectedProduct = {
  id: number;
  name: string;
  sku: string;
  category: string;
  color: string;
  defaultPrice: string;
  product: Producto;
};

export function thumbColorFromId(id: number): string {
  const palette = [
    "#e9d5c1",
    "#d9e4d0",
    "#cbd8e8",
    "#ead9ed",
    "#f0dfb9",
    "#d4e8e4",
    "#f0d4d4",
    "#dde0f0",
  ];
  return palette[Math.abs(id) % palette.length];
}

export function mapProductoToSelected(product: Producto): SelectedProduct {
  return {
    id: product.CKId,
    name: product.CKDescripcion,
    sku: String(product.CKCodigo),
    category: product.grupo?.GDescripcion || "Ungrouped",
    color: thumbColorFromId(product.CKId),
    defaultPrice: Number(product.CKPrecioPublico).toFixed(2),
    product,
  };
}

export function defaultPriceConfig(price: string): PriceConfig {
  return { mode: "fixed", fixed: price, min: "", max: "" };
}

function formatPriceValue(value: number | string | null | undefined): string {
  if (value == null || value === "") return "";
  const num = Number(value);
  if (Number.isNaN(num)) return "";
  return num.toFixed(2);
}

export function mapServerItemToSelected(
  item: LeadGenItemServer,
): SelectedProduct {
  return mapProductoToSelected(item.invcaruni);
}

export function priceConfigFromServer(item: LeadGenItemServer): PriceConfig {
  if (item.LGIPriceMode === "RANGE") {
    return {
      mode: "range",
      fixed: "",
      min: formatPriceValue(item.LGIPrecioMin),
      max: formatPriceValue(item.LGIPrecioMax),
    };
  }
  return {
    mode: "fixed",
    fixed: formatPriceValue(item.LGIPrecioFijo),
    min: "",
    max: "",
  };
}

export function hydrateCatalogFromServer(items: LeadGenItemServer[]): {
  selected: SelectedProduct[];
  prices: Record<number, PriceConfig>;
} {
  const selected = items.map(mapServerItemToSelected);
  const prices: Record<number, PriceConfig> = {};
  for (const item of items) {
    prices[item.LGIInvcaruniId] = priceConfigFromServer(item);
  }
  return { selected, prices };
}

export function buildSavePayload(
  items: SelectedProduct[],
  productPrices: Record<number, PriceConfig>,
): SaveLeadGenCatalogPayload {
  return {
    items: items.map((item) => {
      const price = productPrices[item.id] ?? defaultPriceConfig("");
      if (price.mode === "range") {
        return {
          productId: item.id,
          priceMode: "RANGE" as const,
          fixed: null,
          min: price.min ? Number(price.min) : null,
          max: price.max ? Number(price.max) : null,
        };
      }
      return {
        productId: item.id,
        priceMode: "FIXED" as const,
        fixed: price.fixed ? Number(price.fixed) : null,
        min: null,
        max: null,
      };
    }),
  };
}

export function priceLabel(price: PriceConfig | undefined): string {
  if (!price) return "Not set";
  if (price.mode === "range") {
    if (price.min && price.max) return `$${price.min} – $${price.max}`;
    if (price.min) return `From $${price.min}`;
    if (price.max) return `Up to $${price.max}`;
  }
  return price.fixed ? `$${price.fixed}` : "Not set";
}
