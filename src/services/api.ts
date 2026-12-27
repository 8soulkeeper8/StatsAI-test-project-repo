import type { AnalysisReport } from "../types";

const API_URL = "http://localhost:5173/api";

export async function analyzeFile(
  file: File
): Promise<AnalysisReport> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/analyze`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Analysis failed");
  }

  return result;
}

export async function sendToTelegram(report: AnalysisReport) {
  const response = await fetch(`${API_URL}/telegram`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      report,
      aiSummary: report.aiSummary,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Telegram sending failed");
  }

  return result;
}
