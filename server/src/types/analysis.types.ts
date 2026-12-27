
export interface SalesRow {
  date: string;
  sku: string;
  orders: number;
  revenue: number;
  adSpend: number;
  stock: number;
  cogs?: number;
}

export type AlertType =
  | "high_ad_spend"
  | "low_stock"
  | "sales_drop"
  | "sales_growth"
  | "negative_profit"
  | "revenue_drop"
  | "ad_spend_increase";

export interface Alert {
  type: AlertType;
  severity: "high" | "medium";
  message: string;
  recommendation: string;
}

export interface PeriodMetrics {
  orders: number;
  revenue: number;
  adSpend: number;
  adShare: number;
}

export interface ProductAnalysis {
  sku: string;
  orders: number;
  revenue: number;
  adSpend: number;
  stock: number;
  adShare: number;
  stockCoverage: number;
  salesChange: number | null;
  profitAfterAds: number | null;
  alerts: Alert[];
}

export interface AnalysisReport {
  createdAt: string;
  totalRevenue: number;
  totalAdSpend: number;
  totalOrders: number;
  products: ProductAnalysis[];
  summary: string;
}
