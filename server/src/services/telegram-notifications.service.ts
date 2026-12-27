
import { AnalysisReport } from "../types/analysis.types";
import { sendTelegramMessage } from "./telegram.service";

export async function sendAnalysisNotifications(
  report: AnalysisReport
) {
  const messages: string[] = [];

  for (const product of report.products) {
    for (const alert of product.alerts) {
      const emoji =
        alert.type === "sales_growth"
          ? "🟢"
          : alert.severity === "high"
            ? "🔴"
            : "🟡";

      messages.push(
        `${emoji} ${product.sku}\n` +
        `${alert.message}\n` +
        `Рекомендация: ${alert.recommendation}`
      );
    }
  }

  if (messages.length === 0) {
    return;
  }

  const message =
    `📊 <b>Отчёт по складу</b>\n\n` +
    messages.join("\n\n");

  await sendTelegramMessage(message);
}
