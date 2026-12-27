import { useState } from "react";

import FileUploader from "../components/FileUploader";
import StatsCards from "../components/StatsCards";
import ProductsTable from "../components/ProductsTable";
import AnalysisReport from "../components/AnalysisReport";

import { analyzeFile, sendToTelegram } from "../services/api";
import type { AnalysisReport as Report } from "../types";

export default function Dashboard() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleUpload(file: File) {
    setLoading(true);
    setError("");
    setSuccess("");
    setReport(null);

    try {
      const result = await analyzeFile(file);
      setReport(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ошибка анализа"
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleTelegram() {
    if (!report) return;

    setSending(true);
    setError("");
    setSuccess("");

    try {
      await sendToTelegram(report);
      setSuccess("Сводка успешно отправлена в Telegram!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ошибка отправки"
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="dashboard">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">M</div>
          <span>marketpulse<span className="brand-ai">.ai</span></span>
        </div>

        <span className="topbar-label">AI ANALYTICS</span>
      </header>

      <div className="page-content">
        <section className="page-heading">
          <div>
            <span className="eyebrow">OVERVIEW / DAILY REPORT</span>
            <h1>Доброе утро!</h1>
            <p>
              Посмотрим, как дела у вашего магазина сегодня.
            </p>
          </div>

          <span className="date-label">
            {new Date().toLocaleDateString("ru-RU")}
          </span>
        </section>

        <FileUploader
          onUpload={handleUpload}
          loading={loading}
        />

        {loading && (
          <div className="loading">Анализируем товары...</div>
        )}

        {error && <div className="error-message">{error}</div>}
        {success && (
          <div className="success-message">{success}</div>
        )}

        {report && (
          <>
            <StatsCards report={report} />

            <AnalysisReport report={report} />

            <section className="products-section">
              <div className="section-heading">
                <div>
                  <h2>Товары магазина</h2>
                  <p>Результаты анализа по каждому товару</p>
                </div>

                <span>{report.products.length} товаров</span>
              </div>

              <ProductsTable products={report.products} />
            </section>

            <button
              className="telegram-button"
              onClick={handleTelegram}
              disabled={sending}
            >
              {sending
                ? "Отправляем..."
                : "↗ Отправить сводку в Telegram"}
            </button>
          </>
        )}

        <footer>
          MarketPulse
        </footer>
      </div>
    </main>
  );
}