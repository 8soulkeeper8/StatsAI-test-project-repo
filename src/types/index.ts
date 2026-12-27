export interface Alert {
  type: string;
  severity: "high" | "medium";
  message: string;
  recommendation: string;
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
  aiSummary: string;
}