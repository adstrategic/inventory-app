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
  color: string;
  quantity: string;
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

export function createFreeTextItem(
  id: number,
  name: string,
  quantity: string = "",
): SelectedProduct {
  return {
    id,
    name,
    color: thumbColorFromId(id),
    quantity,
  };
}

export function defaultPriceConfig(price: string = ""): PriceConfig {
  return { mode: "fixed", fixed: price, min: "", max: "" };
}

function formatPriceValue(value: number | string | null | undefined): string {
  if (value == null || value === "") return "";
  const num = Number(value);
  if (Number.isNaN(num)) return "";
  return num.toFixed(2);
}

export function parseQuantity(value: string | undefined): number | null {
  if (!value?.trim()) return null;
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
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
  const selected = items.map((item) =>
    createFreeTextItem(
      item.LGIId,
      item.LGINombre,
      item.LGICantidad != null && item.LGICantidad > 0
        ? String(item.LGICantidad)
        : "",
    ),
  );
  const prices: Record<number, PriceConfig> = {};
  for (const item of items) {
    prices[item.LGIId] = priceConfigFromServer(item);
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
      const quantity = parseQuantity(item.quantity);
      if (price.mode === "range") {
        return {
          name: item.name.trim(),
          quantity,
          priceMode: "RANGE" as const,
          fixed: null,
          min: price.min ? Number(price.min) : null,
          max: price.max ? Number(price.max) : null,
        };
      }
      return {
        name: item.name.trim(),
        quantity,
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
