import type { Producto } from "@/features/products";

export type LeadGenPriceModeServer = "FIXED" | "RANGE";

export interface LeadGenItemServer {
  LGIId: number;
  LGIOrganizationId: string;
  LGIInvcaruniId: number;
  LGINro: number;
  LGIPriceMode: LeadGenPriceModeServer;
  LGIPrecioFijo: number | string | null;
  LGIPrecioMin: number | string | null;
  LGIPrecioMax: number | string | null;
  invcaruni: Producto;
}

export interface LeadGenCatalogResponse {
  data: LeadGenItemServer[];
}

export interface SaveLeadGenCatalogItem {
  productId: number;
  priceMode: LeadGenPriceModeServer;
  fixed?: number | null;
  min?: number | null;
  max?: number | null;
}

export interface SaveLeadGenCatalogPayload {
  items: SaveLeadGenCatalogItem[];
}

export interface SendPriceListItem {
  name: string;
  price: string;
}

export interface SendPriceListPayload {
  items: SendPriceListItem[];
}

export interface SendPriceListResponse {
  message: string;
  to: string;
  mode?: "test" | "leads";
  recipients?: string[];
  sent?: number;
  errors?: number;
}

export interface LeadServer {
  LDId: number;
  LDOrganizationId: string;
  LDBlueBookNumber: string | null;
  LDCompanyName: string;
  LDEmail: string;
  LDLocation: string | null;
  LDPhone: string | null;
  LDActivo: boolean;
  creadoOModificado?: string;
  usuario?: string;
}

export interface LeadsListResponse {
  data: LeadServer[];
}

export interface CreateLeadPayload {
  companyName: string;
  email: string;
  blueBookNumber?: string | null;
  location?: string | null;
  phone?: string | null;
  active?: boolean;
}

export interface UpdateLeadPayload {
  companyName?: string;
  email?: string;
  blueBookNumber?: string | null;
  location?: string | null;
  phone?: string | null;
  active?: boolean;
}

export interface LeadMutationResponse {
  data: LeadServer;
}
