
import OpenAI from "openai";
import { AnalysisReport } from "../types/analysis.types";

export async function generateAiSummary(
  report: AnalysisReport
): Promise<string> {
  if (!process.env.OPENAI_API_KEY) {
    return report.summary;
  }

  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const data = report.products
    .filter((p) => p.alerts.length > 0)
    .map((p) => ({
      sku: p.sku,
      revenue: p.revenue,
      adShare: p.adShare,
      stockCoverage: Number.isFinite(p.stockCoverage)
        ? p.stockCoverage
        : null,
      alerts: p.alerts,
    }));

  if (!data.length) {
    return "Критических проблем не обнаружено. Продолжайте наблюдать за показателями.";
  }

  try {
    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions: `
Ты помощник менеджера небольшого магазина на маркетплейсе.

Тебе передаются уже рассчитанные показатели и проверенные сигналы.
Не пересчитывай показатели и не придумывай новые проблемы.
Не меняй severity и не добавляй товары, которых нет во входных данных.

Составь короткую утреннюю сводку на русском языке:
1. Самые важные проблемы.
2. Что конкретно нужно сделать менеджеру.
3. Какие показатели стоит проверить дополнительно.

Не более 150 слов. Пиши понятно и по делу.
Если данных недостаточно, прямо укажи это.
      `,
      input: JSON.stringify(data),
    });

    return response.output_text || report.summary;

  } catch (error) {
    console.error("AI service error:", error);
    return report.summary;
  }
}
