import type { AnalysisReport as Report } from "../types";

interface Props {
  report: Report;
}

export default function AnalysisReport({ report }: Props) {
  const products = report.products.filter(
    (p) => p.alerts.length > 0
  );

  return (
    <section className="report-section">
      <div className="section-heading">
        <div>
          <h2>Что требует внимания</h2>
          <p>Результаты автоматического анализа</p>
        </div>
        <span className="ai-label">AI INSIGHTS</span>
      </div>

      <div className="ai-summary">
        <div className="ai-summary-title">
          ✦ Рекомендации помощника
        </div>
        <p>{report.aiSummary}</p>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <h3>Все показатели в норме</h3>
          <p>Критических сигналов не обнаружено.</p>
        </div>
      ) : (
        <div className="alerts-list">
          {products.map((product) => (
            <div className="alert-card" key={product.sku}>
              <div className="alert-card-header">
                <strong>{product.sku}</strong>
                <span>
                  {product.alerts.length} сигнал(ов)
                </span>
              </div>

              {product.alerts.map((alert, index) => (
                <div className="alert-item" key={index}>
                  <span
                    className={
                      alert.type === "sales_growth"
                        ? "alert-dot growth"
                        : alert.severity === "high"
                          ? "alert-dot high"
                          : "alert-dot medium"
                    }
                  />

                  <div>
                    <strong>{alert.message}</strong>
                    <p>Рекомендация: {alert.recommendation}</p>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}