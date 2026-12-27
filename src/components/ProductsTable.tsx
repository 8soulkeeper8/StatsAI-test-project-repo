import type { ProductAnalysis } from "../types";

interface Props {
  products: ProductAnalysis[];
}

export default function ProductsTable({ products }: Props) {
  const money = (value: number) =>
    new Intl.NumberFormat("ru-RU").format(value) + " ₽";

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Товар</th>
            <th>Заказы</th>
            <th>Выручка</th>
            <th>Реклама</th>
            <th>Доля рекламы</th>
            <th>Остаток</th>
            <th>Статус</th>
          </tr>
        </thead>

        <tbody>
          {products.map((product) => {
            const hasProblem = product.alerts.some(
              (alert) => alert.type !== "sales_growth"
            );

            return (
              <tr key={product.sku}>
                <td className="sku">{product.sku}</td>
                <td>{product.orders}</td>
                <td>{money(product.revenue)}</td>
                <td>{money(product.adSpend)}</td>
                <td>{(product.adShare * 100).toFixed(1)}%</td>
                <td>{product.stock}</td>
                <td>
                  {hasProblem ? (
                    <span className="status warning">Проблема</span>
                  ) : (
                    <span className="status success">Норма</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}