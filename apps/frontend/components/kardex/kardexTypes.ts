export interface KardexProduct {
  id: string;
  invcaruniId: number;
  group: string;
  code: string;
  name: string;
  unit: string;
  salesPrice: number;
  invIni: number;
  inputs: number;
  inputsUSD: number;
  outputs: number;
  outputsUSD: number;
  invEnd: number;
  avgCost: number;
  lastCost: number;
  stockValue: number;
  totalValueLastCost: number;
  minStock: number;
}

export interface KardexLot {
  id: string;
  origen: string; // 1-4
  lote: string; // lot number
  documento: string; // lot document number/reference
  productId: string;
  productName: string;
  invIni: number; // initial stock for this lot
  inputs: number;
  outputs: number;
  invEnd: number;
}

export type TransactionType = "Importación" | "Venta" | "Ajuste" | "Devolución";
export type TransactionClass = 1 | 2 | 3;

export interface KardexTransaction {
  id: string;
  type: TransactionClass;
  transac: TransactionType;
  typeLabel?: "Entry" | "Exit";
  lote?: string;
  documentNumber?: string;
  date: string; // "2 jun 2025"
  productId: string;
  productDescription: string;
  csmSppl: string;
  costPrice?: number;
  salePrice?: number;
  quantity: number;
  isPendingCostZero?: boolean;
}

export interface KardexProductTotals {
  invIni: number;
  inputs: number;
  inputsUSD: number;
  outputs: number;
  outputsUSD: number;
  invEnd: number;
  stockValue: number;
  totalValueLastCost: number;
}

export interface KardexLotTotals {
  invIni: number;
  inputs: number;
  outputs: number;
  invEnd: number;
}

export interface MonthlyKardexData {
  month: string;
  inputs: number;
  outputs: number;
  stockValue: number;
}

export interface KardexFilters {
  product: string;
  group: string;
  code: string;
  transac: string;
}

/** Filters that scope the data fetched from the backend (product, group, country). */
export interface KardexDataFilters {
  product: string;          // "All" or CKDescripcion
  invcaruniId: number | null; // null when product is "All"
  group: string;            // "All" or GDescripcion
  country: string;          // "All" or pais.nombre
}
