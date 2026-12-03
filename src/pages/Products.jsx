import { Columns3, Download, Plus, Search, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import StatusBadge from "../components/StatusBadge";
import { valueClass } from "../components/statusStyles";
import { formatCurrency, formatPercent, summarizeProducts } from "../data/products";
import { productsToCsv } from "../data/csv";
import { hasListingDraft } from "../data/listing";
import { calcOptions } from "../data/settings";
import { downloadFile, todayStamp } from "../utils/download";
import { pathFor } from "../routes";

const statusOptions = ["Todos", "Lucrativo", "Margem baixa", "Prejuízo"];

export default function Products({ products, settings }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const summary = useMemo(
    () => summarizeProducts(products, calcOptions(settings)),
    [products, settings]
  );

  const displayedProducts = summary.calculated.filter((product) => {
    const matchesSearch = `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesStatus = statusFilter === "Todos" || product.metrics.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = [
    ["Produtos", summary.totalProducts],
    ["Lucrativos", summary.profitable.length],
    ["Margem baixa", summary.lowMargin.length],
    ["Prejuízo", summary.loss.length],
  ];

  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Produtos</h1>
          <p>Lucro e margem de cada produto no preço atual.</p>
        </div>
        <div className="actions">
          <Link className="btn" to="/comparar">
            <Columns3 aria-hidden="true" size={16} />
            Comparar
          </Link>
          <Link className="btn" to="/produtos/importar">
            <Upload aria-hidden="true" size={16} />
            Importar CSV
          </Link>
          <button
            className="btn"
            disabled={products.length === 0}
            onClick={() =>
              downloadFile(productsToCsv(products), `produtos-${todayStamp()}.csv`, "text/csv;charset=utf-8")
            }
            type="button"
          >
            <Download aria-hidden="true" size={16} />
            Exportar CSV
          </button>
          <Link className="btn btn--primary" to="/produtos/novo">
            <Plus aria-hidden="true" size={18} />
            Novo produto
          </Link>
        </div>
      </header>

      <section aria-label="Resumo" className="stats">
        {stats.map(([label, value]) => (
          <div className="stat" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="toolbar">
          <label className="field field--grow">
            Buscar
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nome ou categoria"
              type="search"
              value={search}
            />
          </label>
          <label className="field">
            Status
            <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
              {statusOptions.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
        </div>

        {displayedProducts.length === 0 ? (
          <div className="empty">
            <Search aria-hidden="true" size={20} />
            <p>Nenhum produto encontrado com esses filtros.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table table--stack">
              <caption className="sr-only">
                {displayedProducts.length} de {summary.totalProducts} produtos
              </caption>
              <thead>
                <tr>
                  <th scope="col">Produto</th>
                  <th className="num" scope="col">Preço</th>
                  <th className="num" scope="col">Lucro por venda</th>
                  <th className="num" scope="col">Margem</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {displayedProducts.map((product) => {
                  const { metrics } = product;
                  const color = valueClass(metrics.status);

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="table__name">
                          <Link to={pathFor("product-details", product.id)}>{product.name}</Link>
                          <div className="table__tags">
                            <span className="tag">{product.category}</span>
                            {product.stage === "candidato" && (
                              <span className="tag tag--accent">Candidato</span>
                            )}
                            {product.isExample && <span className="tag">Exemplo</span>}
                            {hasListingDraft(product.listingDraft) && <span className="tag">Rascunho de anúncio</span>}
                          </div>
                        </div>
                      </td>
                      <td className="num" data-label="Preço">
                        {formatCurrency(product.price)}
                      </td>
                      <td className={`num ${color}`} data-label="Lucro por venda">
                        {formatCurrency(metrics.profit)}
                      </td>
                      <td className={`num ${color}`} data-label="Margem">
                        {formatPercent(metrics.margin)}
                      </td>
                      <td data-label="Status">
                        <StatusBadge status={metrics.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AppShell>
  );
}
