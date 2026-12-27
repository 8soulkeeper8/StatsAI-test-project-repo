
import { Router } from "express";
import multer from "multer";

import { parseSalesCsv } from "../services/csv.service";
import { analyzeSales } from "../services/analytics.service";
import { generateAiSummary } from "../services/ai.service";
import { sendTelegramMessage } from "../services/telegram.service";
import { AnalysisReport } from "../types/analysis.types";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

// Форматирование чисел
function formatNumber(value: number): string {
  return value.toLocaleString("ru-RU");
}

// Полная сводка
function createTelegramReportMessage(
  report: AnalysisReport,
  aiSummary?: string
): string {
  const productsWithAlerts = report.products.filter(
    (product) => product.alerts.length > 0
  );

  return [
    "☀️ <b>MARKETPULSE — СВОДКА</b>",
    "",
    `💰 Выручка: ${formatNumber(report.totalRevenue)}`,
    `📦 Заказы: ${report.totalOrders}`,
    `📢 Реклама: ${formatNumber(report.totalAdSpend)}`,
    "",
    "🤖 <b>АНАЛИЗ:</b>",
    aiSummary || report.summary,
    "",
    "📊 <b>ТОВАРЫ, ТРЕБУЮЩИЕ ВНИМАНИЯ:</b>",
    ...(productsWithAlerts.length > 0
      ? productsWithAlerts.map((product) => {
          return `• <b>${product.sku}</b>\n${product.alerts
            .map(
              (alert) =>
                `${
                  alert.type === "sales_growth"
                    ? "  🟢"
                    : alert.severity === "high"
                      ? "  🔴"
                      : "  🟡"
                } ${alert.message}`
            )
            .join("\n")}`;
        })
      : ["✅ Проблемных товаров не обнаружено"]),
  ].join("\n");
}

// Анализ CSV
router.post("/analyze", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({
        error: "CSV file is required",
      });
      return;
    }

    const rows = parseSalesCsv(req.file.buffer);

    const report = analyzeSales(rows);

    const aiSummary = await generateAiSummary(report);

    res.json({
      ...report,
      aiSummary,
    });
  } catch (error) {
    res.status(400).json({
      error:
        error instanceof Error
          ? error.message
          : "Analysis failed",
    });
  }
});

// Ручная отправка полной сводки
router.post("/telegram", async (req, res) => {
  try {
    const { report, aiSummary } = req.body as {
      report: AnalysisReport;
      aiSummary?: string;
    };

    if (!report || !Array.isArray(report.products)) {
      res.status(400).json({
        error: "Invalid report",
      });
      return;
    }

    const message = createTelegramReportMessage(
      report,
      aiSummary
    );

    await sendTelegramMessage(message);

    res.json({
      success: true,
      message: "Telegram report sent successfully",
    });
  } catch (error) {
    res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : "Telegram error",
    });
  }
});

export default router;
