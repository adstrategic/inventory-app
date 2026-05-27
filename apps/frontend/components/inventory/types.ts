/** Footer totals for the kardex table (full filtered dataset from API). */
export interface InventoryKardexTableTotals {
  invEnd: number;
  totalValueAvgCost: number;
  totalValueLastCost: number;
}

export interface InventoryKardexSummaryRow {
  id: string;
  code: string;
  product: string;
  group: string;
  unit: string;
  invEnd: number;
  avgCost: number;
  lastCost: number;
  totalValueAvgCost: number;
  totalValueLastCost: number;
  minStock: number;
}

export interface OriginBreakdownItem {
  country: string;
  stock: number;
  percentage: number;
}

export interface InventoryItem {
  id: string;
  code: string;
  product: string;
  group: string;
  lot: string;
  inputs: number;
  outputs: number;
  stock: number; // Balance in kg
  purchaseDate: string; // ISO format or YYYY-MM-DD
  countryOfOrigin: string;
  unitCostUSD: number;
  totalValueUSD: number;
  minStock: number;
  dio: number; // Days Inventory Outstanding
  measurementUnit?: string;
}

export interface KPIMetric {
  title: string;
  value: number | string;
  delta: number; // Percentage change
  unit?: string;
  tooltip: string;
  icon: any; // We'll pass the lucide-react icon component
  iconColor?: string;
  iconBg?: string;
  cardBg?: string;
}

export interface FilterState {
  dateRange: "30d" | "60d" | "90d" | "6m" | "1y" | "Custom";
  country: string;
  product: string;
  group: string;
  isDetailedView: boolean;
}

export interface InventoryFilterOptions {
  countries: string[];
  products: string[];
  groups: string[];
}
