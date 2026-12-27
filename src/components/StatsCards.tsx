import type { AnalysisReport } from "../types";

interface Props {
  report: AnalysisReport;
}

export default function StatsCards({ report }: Props) {
  const problemCount = report.products.filter(
    (p) => p.alerts.length > 0
  ).length;

  const money = (value: number) =>
    new Intl.NumberFormat("ru-RU").format(value) + " ₽";

  const stats = [
    {
      label: "Общая выручка",
      value: money(report.totalRevenue),
      icon: "↗",
    },
    {
      label: "Заказы",
      value: report.totalOrders.toString(),
      icon: "▣",
    },
    {
      label: "Расходы на рекламу",
      value: money(report.totalAdSpend),
      icon: "◎",
    },
    {
      label: "Требуют внимания",
      value: problemCount.toString(),
      icon: "⚠",
    },
  ];

  return (
    <div className="stats-grid">
      {stats.map((stat) => (
        <div className="stat-card" key={stat.label}>
          <div className="stat-top">
            <span>{stat.label}</span>
            <span>{stat.icon}</span>
          </div>

          <strong>{stat.value}</strong>
        </div>
      ))}
    </div>
  );
}