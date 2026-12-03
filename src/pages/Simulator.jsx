import {
  Download,
  ExternalLink,
  Info,
  RefreshCw,
  Save,
} from "lucide-react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import {
  buildSimulationRows,
  calculateProduct,
  formatCurrency,
  formatPercent,
} from "../data/products";
import "./MarketplacePages.css";

export default function Simulator({ onNavigate, onSaveProduct, product, products }) {
  const [selectedProductId, setSelectedProductId] = useState(product.id);
  const selectedProduct =
    products.find((currentProduct) => currentProduct.id === selectedProductId) || product;
  const [draft, setDraft] = useState(selectedProduct);
  const simulationRows = useMemo(() => buildSimulationRows(draft), [draft]);
  const currentMetrics = calculateProduct(draft);
  const recommendedRow = simulationRows.find((row) => row.margin >= 20) || simulationRows.at(-1);
  const minProfitRow =
    simulationRows.find((row) => row.profit >= 10) || simulationRows.at(-1);
  const chartData = simulationRows.map((row) => ({
    priceLabel: formatCurrency(row.price),
    profit: Number(row.profit.toFixed(2)),
    margin: Number(row.margin.toFixed(2)),
  }));

  function updateDraft(field, value) {
    setDraft((currentDraft) => ({ ...currentDraft, [field]: value }));
  }

  function changeProduct(productId) {
    const nextProduct = products.find((currentProduct) => currentProduct.id === productId);

    if (!nextProduct) return;

    setSelectedProductId(productId);
    setDraft(nextProduct);
  }

  function saveSimulation() {
    onSaveProduct({ ...draft, price: recommendedRow.price });
    onNavigate("product-details", draft.id);
  }

  return (
    <AppShell activePage="simulator" onNavigate={onNavigate}>
      <section className="page-heading">
        <div>
          <h1>Simulador de Preço</h1>
          <p>Simule diferentes preços de venda e descubra a melhor margem de lucro para o seu produto.</p>
        </div>
        <div className="page-actions">
          <select
            className="product-switcher"
            onChange={(event) => changeProduct(event.target.value)}
            value={selectedProductId}
          >
            {products.map((currentProduct) => (
              <option key={currentProduct.id} value={currentProduct.id}>
                {currentProduct.name}
              </option>
            ))}
          </select>
          <button className="ghost-action">
            <Download size={18} />
            Carregar Produto
          </button>
          <button className="primary-action" onClick={saveSimulation}>
            <Save size={19} />
            Salvar Simulação
          </button>
        </div>
      </section>

      <section className="simulator-top sim-card">
        <div className="selected-product">
          <span>Produto selecionado</span>
          <div className="selected-product__row">
            <div className="selected-product__image">{draft.emoji}</div>
            <div>
              <h2>
                {draft.name}
                {draft.isExample && <span className="example-badge">Exemplo</span>}
              </h2>
              <em>{draft.category}</em>
              <p>{draft.code}</p>
            </div>
          </div>
          <button className="ghost-action" onClick={() => onNavigate("product-details", draft.id)}>
            Ver detalhes do produto
            <ExternalLink size={16} />
          </button>
        </div>

        <div className="cost-form">
          <h3>Informações de Custos <Info size={15} /></h3>
          <div className="form-grid">
            <label>Custo do Produto<input type="number" step="0.01" value={draft.productCost} onChange={(event) => updateDraft("productCost", event.target.value)} /></label>
            <label>Custo do Frete (Flex)<input type="number" step="0.01" value={draft.shippingCost} onChange={(event) => updateDraft("shippingCost", event.target.value)} /></label>
            <label>Embalagem e Outros<input type="number" step="0.01" value={draft.packagingCost} onChange={(event) => updateDraft("packagingCost", event.target.value)} /></label>
            <label>Taxa de Anúncio
              <select value={draft.adType} onChange={(event) => updateDraft("adType", event.target.value)}>
                <option value="Clássico">Clássico</option>
                <option value="Premium">Premium</option>
                <option value="Grátis">Grátis</option>
              </select>
            </label>
            <label>Categoria ML<input value={draft.mlCategory} onChange={(event) => updateDraft("mlCategory", event.target.value)} /></label>
            <label>Taxa de Comissão ML (%)<input type="number" step="0.01" value={draft.commissionRate} onChange={(event) => updateDraft("commissionRate", event.target.value)} /></label>
          </div>
        </div>

        <div className="other-costs">
          <h3>Outros Custos</h3>
          <label>Taxa de Pagamento ({draft.paymentRate}%)
            <input type="number" step="0.01" min="0" max="100" value={draft.paymentRate} onChange={(event) => updateDraft("paymentRate", event.target.value)} />
          </label>
          <div className="other-costs__calc">
            <span>Valor calculado:</span>
            <strong>{formatCurrency((Number(draft.price) || 0) * ((Number(draft.paymentRate) || 0) / 100))}</strong>
          </div>
          <label>Impostos Estimados
            <input type="number" step="0.01" value={draft.taxes} onChange={(event) => updateDraft("taxes", event.target.value)} />
          </label>
          <p><Info size={15} /> Valores calculados com base nas taxas do Mercado Livre.</p>
        </div>
      </section>

      <section className="simulator-layout">
        <div className="simulator-main sim-card">
          <div className="section-title">
            <div>
              <h2>Simulação de Preços</h2>
              <p className="sim-subtitle">Veja como o lucro e a margem variam conforme o preço de venda.</p>
            </div>
            <div className="page-actions">
              <button className="ghost-action">
                De {formatCurrency(simulationRows[0].price)} até {formatCurrency(simulationRows.at(-1).price)}
              </button>
              <button className="ghost-action purple-text"><RefreshCw size={17} />Recalcular</button>
            </div>
          </div>

          <table className="simulation-table">
            <thead>
              <tr>
                <th>Preço de Venda</th>
                <th>Taxas e Custos</th>
                <th>Lucro Líquido</th>
                <th>Margem de Lucro</th>
                <th>Lucro por Venda</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {simulationRows.map((row) => (
                <tr className={row.price === recommendedRow.price ? "selected" : ""} key={row.price}>
                  <td>{formatCurrency(row.price)}</td>
                  <td>{formatCurrency(row.totalCosts)}</td>
                  <td className={row.profit < 0 ? "negative" : row.status === "Margem baixa" ? "warning-text" : "positive"}>{formatCurrency(row.profit)}</td>
                  <td className={row.margin < 0 ? "negative" : row.status === "Margem baixa" ? "warning-text" : "positive"}>{formatPercent(row.margin)}</td>
                  <td className={row.profit < 0 ? "negative" : "positive"}>{formatCurrency(row.profit)}</td>
                  <td><span className={`badge ${row.status === "Prejuízo" ? "danger" : row.status === "Margem baixa" ? "warning" : "success"}`}>{row.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="tiny-note"><Info size={15} /> Taxas e custos do preço atual: <strong>{formatCurrency(currentMetrics.totalCosts)}</strong></p>

          <div className="sim-chart-title">
            <h2>Evolução do Lucro por Preço</h2>
            <div><span className="legend-green" />Lucro Líquido (R$)<span className="legend-purple" />Margem de Lucro (%)</div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData} margin={{ left: -10, right: 18, top: 10 }}>
              <XAxis dataKey="priceLabel" stroke="#8b95aa" tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" stroke="#8b95aa" tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#8b95aa" tickFormatter={(value) => `${value}%`} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "#111a2b", border: "1px solid #253149", borderRadius: 12 }} />
              <Line yAxisId="left" type="monotone" dataKey="profit" stroke="#35e078" strokeWidth={3} />
              <Line yAxisId="right" type="monotone" dataKey="margin" stroke="#8b5cf6" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <aside className="simulator-side">
          <section className="sim-card summary-box">
            <h2>Resumo da Simulação</h2>
            {[
              ["Preço ideal sugerido", formatCurrency(recommendedRow.price)],
              ["Lucro por venda", formatCurrency(recommendedRow.profit)],
              ["Margem de lucro", formatPercent(recommendedRow.margin)],
              ["Ponto de equilíbrio", formatCurrency(currentMetrics.breakEven)],
              ["Markup sobre o custo", formatPercent(((recommendedRow.price - draft.productCost) / Math.max(draft.productCost, 1)) * 100)],
            ].map(([label, value], index) => (
              <p key={label}><span>{label}</span><strong className={index === 0 ? "positive" : ""}>{value}</strong></p>
            ))}
          </section>

          <section className="sim-card recommendations">
            <h2>Recomendações</h2>
            <article className="green">
              <strong>Para uma margem mínima de 20%</strong>
              <p>Preço ideal: {formatCurrency(recommendedRow.price)}<br />Lucro por venda: {formatCurrency(recommendedRow.profit)}</p>
            </article>
            <article className="yellow">
              <strong>Para um lucro mínimo de R$ 10,00</strong>
              <p>Preço ideal: {formatCurrency(minProfitRow.price)}<br />Margem obtida: {formatPercent(minProfitRow.margin)}</p>
            </article>
            <article className="purple">
              <strong>Estratégia sugerida</strong>
              <p>Use o preço sugerido como ponto inicial e compare com concorrentes antes de publicar.</p>
            </article>
          </section>
        </aside>
      </section>

      <p className="sim-footer-note"><Info size={15} /> Os valores exibidos são estimativas baseadas nos custos informados manualmente.</p>
    </AppShell>
  );
}
