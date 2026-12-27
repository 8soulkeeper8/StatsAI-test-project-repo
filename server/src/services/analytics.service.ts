
import {
  SalesRow,
  ProductAnalysis,
  AnalysisReport,
  Alert,
} from "../types/analysis.types";

const AD_SHARE_LIMIT = 0.20;
const STOCK_DAYS_LIMIT = 7;
const SALES_DROP_LIMIT = 0.30;

const DAY_MS = 24 * 60 * 60 * 1000;

function parseDate(date: string): number {
  const [year, month, day] = date.split("-").map(Number);

  return Date.UTC(year, month - 1, day);
}

function getDateString(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

function formatStockCoverage(days: number): string {
  if (days < 1) {
    return "Товар почти закончился";
  }

  const roundedDays = Math.floor(days);
  const lastTwoDigits = roundedDays % 100;
  const lastDigit = roundedDays % 10;
  const unit =
    lastTwoDigits >= 11 && lastTwoDigits <= 14
      ? "дней"
      : lastDigit === 1
        ? "день"
        : lastDigit >= 2 && lastDigit <= 4
          ? "дня"
          : "дней";

  return `Остатка хватит примерно на ${roundedDays} ${unit}`;
}


export function analyzeSales(rows: SalesRow[]): AnalysisReport {
  if (!rows.length) {
    throw new Error("CSV file contains no data");
  }

  // Проверяем дубликаты: один товар — одна запись за дату.
  const seenRecords = new Set<string>();

  for (const row of rows) {
    const key = `${row.date}_${row.sku}`;

    if (seenRecords.has(key)) {
      throw new Error(
        `Duplicate record: товар ${row.sku} повторяется за дату ${row.date}`
      );
    }

    seenRecords.add(key);
  }


  const grouped = new Map<string, SalesRow[]>();

  for (const row of rows) {
    const current = grouped.get(row.sku) || [];
    current.push(row);
    grouped.set(row.sku, current);
  }

  const allDates = rows.map((row) => parseDate(row.date));
  const latestTimestamp = Math.max(...allDates);

  const latestDate = getDateString(latestTimestamp);

  const currentPeriodStart = latestTimestamp - 6 * DAY_MS;
  const previousPeriodStart = latestTimestamp - 13 * DAY_MS;
  const previousPeriodEnd = latestTimestamp - 7 * DAY_MS;

  const products: ProductAnalysis[] = [];
  console.log("TOTAL ROWS:", rows.length);
console.log("UNIQUE SKUS:", [...new Set(rows.map((r) => r.sku))]);
console.log("TOTAL PRODUCTS:", grouped.size);

  for (const [sku, records] of grouped) {
    console.log("DATES CHECK:", {
  sku,
  latestProductDate: records
    .map((r) => r.date)
    .sort()
    .at(-1),
  globalLatestDate: latestDate,
});
    console.log("PROCESSING PRODUCT:", sku, "ROWS:", records.length);
    const sorted = [...records].sort(
      (a, b) => parseDate(a.date) - parseDate(b.date)
    );
    

// Берём последнюю запись конкретного товара
const latest = sorted[sorted.length - 1];
const productLatestTimestamp = parseDate(latest.date);

// Периоды рассчитываем относительно даты конкретного товара
const productCurrentPeriodStart =
  productLatestTimestamp - 6 * DAY_MS;

const productPreviousPeriodStart =
  productLatestTimestamp - 13 * DAY_MS;

const productPreviousPeriodEnd =
  productLatestTimestamp - 7 * DAY_MS;

const currentPeriod = sorted.filter((r) => {
  const date = parseDate(r.date);

  return (
    date >= productCurrentPeriodStart &&
    date <= productLatestTimestamp
  );
});

const previousPeriod = sorted.filter((r) => {
  const date = parseDate(r.date);

  return (
    date >= productPreviousPeriodStart &&
    date <= productPreviousPeriodEnd
  );
});

    const currentOrders = currentPeriod.reduce(
      (sum, r) => sum + r.orders,
      0
    );

    const previousOrders = previousPeriod.reduce(
      (sum, r) => sum + r.orders,
      0
    );

    const currentRevenue = currentPeriod.reduce(
      (sum, r) => sum + r.revenue,
      0
    );

    const currentAdSpend = currentPeriod.reduce(
      (sum, r) => sum + r.adSpend,
      0
    );

    const currentCogs = currentPeriod.every(
      (r) => r.cogs !== undefined
    )
      ? currentPeriod.reduce((sum, r) => sum + (r.cogs || 0), 0)
      : null;

    // Последние 7 календарных дней.
    const avgDailyOrders = currentOrders / 7;

    // Реклама за текущие 7 дней.
    const adShare =
      currentRevenue > 0
        ? currentAdSpend / currentRevenue
        : 0;

    // Остаток относительно реальной скорости продаж.
    const stockCoverage =
      avgDailyOrders > 0
        ? latest.stock / avgDailyOrders
        : Infinity;
        console.log("STOCK DEBUG:", {
  sku,
  latestDate: latest.date,
  latestStock: latest.stock,
  currentOrders,
  avgDailyOrders,
  stockCoverage,
});

    // Сравнение двух недель.
    const salesChange =
      previousOrders > 0
        ? (currentOrders - previousOrders) / previousOrders
        : null;

    // Прибыль после себестоимости и рекламы.
    const profitAfterAds =
      currentCogs !== null
        ? currentRevenue - currentAdSpend - currentCogs
        : null;

    const alerts: Alert[] = [];

    if (adShare > AD_SHARE_LIMIT && currentRevenue > 0) {
      alerts.push({
        type: "high_ad_spend",
        severity: adShare > 0.30 ? "high" : "medium",
        message: `Реклама составляет ${(adShare * 100).toFixed(1)}% выручки за 7 дней`,
        recommendation:
          "Проверить рекламные кампании, ставки и эффективность поисковых запросов.",
      });
    }

    if (avgDailyOrders > 0 && stockCoverage < STOCK_DAYS_LIMIT) {
      alerts.push({
        type: "low_stock",
        severity: stockCoverage < 2 ? "high" : "medium",
        message: formatStockCoverage(stockCoverage),
        recommendation:
          "Проверить поставку и запланировать пополнение склада.",
      });
    }

    // Не сигнализируем о падении, если в предыдущей неделе
    // было слишком мало продаж.
    if (
      salesChange !== null &&
      previousOrders >= 10 &&
      salesChange <= -SALES_DROP_LIMIT
    ) {
      alerts.push({
        type: "sales_drop",
        severity: "high",
        message: `Заказы за неделю упали на ${Math.abs(salesChange * 100).toFixed(1)}%`,
        recommendation:
          "Проверить цену, наличие товара, рейтинг и позиции в поиске.",
      });
    }

    if (
      salesChange !== null &&
      previousOrders >= 10 &&
      salesChange >= SALES_DROP_LIMIT
    ) {
      alerts.push({
        type: "sales_growth",
        severity: "medium",
        message: `Заказы за неделю выросли на ${(salesChange * 100).toFixed(1)}%`,
        recommendation:
          "Закрепить успешные изменения и проверить, можно ли масштабировать продажи.",
      });
    }

    if (profitAfterAds !== null && profitAfterAds < 0) {
      alerts.push({
        type: "negative_profit",
        severity: "high",
        message: `Убыток после рекламы и себестоимости: ${Math.abs(profitAfterAds).toFixed(0)}`,
        recommendation:
          "Пересмотреть рекламные расходы, цену и себестоимость товара.",
      });
    }

    products.push({
      sku,
      orders: currentOrders,
      revenue: currentRevenue,
      adSpend: currentAdSpend,
      stock: latest.stock,
      adShare,
      stockCoverage,
      salesChange,
      profitAfterAds,
      alerts,
    });
  }

  const totalRevenue = products.reduce(
    (sum, p) => sum + p.revenue,
    0
  );

  const totalAdSpend = products.reduce(
    (sum, p) => sum + p.adSpend,
    0
  );

  const totalOrders = products.reduce(
    (sum, p) => sum + p.orders,
    0
  );

  const problemCount = products.filter(
    (p) => p.alerts.length > 0
  ).length;

  return {
    createdAt: new Date().toISOString(),
    totalRevenue,
    totalAdSpend,
    totalOrders,
    products,
    summary: `Проанализировано ${products.length} товаров за 7 дней. Требуют внимания: ${problemCount}.`,
  };
}
