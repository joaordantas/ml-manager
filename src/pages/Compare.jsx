import { Info } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import StatusBadge from "../components/StatusBadge";
import { compareProducts } from "../data/compare";
import { formatCurrency, formatPercent } from "../data/products";
import { calcOptions } from "../data/settings";
import { pathFor } from "../routes";

const MAX_SELECTED = 4;

function formatValue(value, format) {
  return format === "percent" ? formatPercent(value) : formatCurrency(value);
}

// A seleção fica na URL (?ids=a,b): dá para recarregar ou compartilhar o link
// e a comparação continua igual. useSearchParams lê e muda essa parte da URL.
export default function Compare({ products, settings }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedIds = (searchParams.get("ids") ?? "")
    .split(",")
    .filter((id) => products.some((product) => product.id === id));
  const selected = selectedIds.map((id) => products.find((product) => product.id === id));
  const options = calcOptions(settings);
  const { metrics, rows } = compareProducts(selected, options);

  function toggle(id) {
    const next = selectedIds.includes(id)
      ? selectedIds.filter((current) => current !== id)
      : [...selectedIds, id].slice(0, MAX_SELECTED);
    setSearchParams(next.length ? { ids: next.join(",") } : {}, { replace: true });
  }

  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Comparar</h1>
          <p>Escolha de 2 a {MAX_SELECTED} produtos para ver lado a lado qual vale mais a pena.</p>
        </div>
      </header>

      <section className="card">
        <h2>Produtos</h2>
        <fieldset className="compare-picker">
          <legend className="sr-only">Selecione os produtos</legend>
          {products.map((product) => {
            const checked = selectedIds.includes(product.id);
            return (
              <label className="check" key={product.id}>
                <input
                  checked={checked}
                  disabled={!checked && selectedIds.length >= MAX_SELECTED}
                  onChange={() => toggle(product.id)}
                  type="checkbox"
                />
                <span>{product.name}</span>
                {product.stage === "candidato" && <span className="tag tag--accent">Candidato</span>}
              </label>
            );
          })}
        </fieldset>
      </section>

      {selected.length < 2 ? (
        <p className="empty">Selecione pelo menos 2 produtos.</p>
      ) : (
        <section className="card">
          <h2>Lado a lado</h2>
          <div className="table-wrap">
            <table className="table compare-table">
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr-only">Indicador</span>
                  </th>
                  {selected.map((product) => (
                    <th key={product.id} scope="col">
                      <Link to={pathFor("product-details", product.id)}>{product.name}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <th scope="row">{row.label}</th>
                    {row.values.map((value, index) => (
                      <td className="num" key={selected[index].id}>
                        {formatValue(value, row.format)}
                        {row.best.includes(index) && <span className="tag tag--accent compare-best">Melhor</span>}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row">Status</th>
                  {metrics.map((item, index) => (
                    <td key={selected[index].id}>
                      <StatusBadge status={item.status} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="card__hint">
            <Info aria-hidden="true" size={14} /> "Melhor" compara só os números. Lucro de 30
            dias depende das vendas informadas em cada produto; para candidatos, costuma ser zero.
          </p>
        </section>
      )}
    </AppShell>
  );
}
