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
  stockValue: number;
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
