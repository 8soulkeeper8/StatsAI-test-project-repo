
import { parse } from "csv-parse/sync";
import { SalesRow } from "../types/analysis.types";

export function parseSalesCsv(buffer: Buffer): SalesRow[] {
  const content = buffer
    .toString("utf-8")
    .replace(/^\uFEFF/, "")
    .trim();

  // Определяем разделитель CSV
  const firstLine = content.split(/\r?\n/)[0];

  let delimiter = ",";

  if (firstLine.includes(";")) {
    delimiter = ";";
  } else if (firstLine.includes("\t")) {
    delimiter = "\t";
  }

  console.log("CSV delimiter:", JSON.stringify(delimiter));
  console.log("CSV header:", JSON.stringify(firstLine));

  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    trim: true,
    delimiter,
    relax_column_count: false,
  }) as Record<string, string>[];

  if (!records.length) {
    throw new Error("CSV file contains no data");
  }

  // Нормализуем заголовки
  const normalizedRecords = records.map((row) => {
    const normalized: Record<string, string> = {};

    for (const [key, value] of Object.entries(row)) {
      normalized[key.trim().toLowerCase()] = value;
    }

    return normalized;
  });

  // Обязательные колонки
  const required = [
    "date",
    "sku",
    "orders",
    "revenue",
    "ad_spend",
    "stock",
  ];

  const columns = Object.keys(normalizedRecords[0]);

  console.log("CSV columns:", columns);

  for (const field of required) {
    if (!columns.includes(field)) {
      throw new Error(
        `Missing CSV column: ${field}. Found: ${columns.join(", ")}`
      );
    }
  }

  // Проверка числовых значений
  const number = (value: string, field: string): number => {
    const result = Number(value);

    if (!Number.isFinite(result) || result < 0) {
      throw new Error(`Invalid value in ${field}: ${value}`);
    }

    return result;
  };

  // Преобразуем строки CSV в объекты SalesRow
  console.log(
  "LAMP CSV ROWS:",
  normalizedRecords.filter((row) => row.sku === "LAMP-01")
);
  return normalizedRecords.map((row): SalesRow => ({
    date: row.date,
    sku: row.sku,
    orders: number(row.orders, "orders"),
    revenue: number(row.revenue, "revenue"),
    adSpend: number(row.ad_spend, "ad_spend"),
    stock: number(row.stock, "stock"),
    cogs:
      row.cogs !== undefined && row.cogs !== ""
        ? number(row.cogs, "cogs")
        : undefined,
  }));
}
