import { ExternalLink, Info, Save, Target } from "lucide-react";
import {
  Line,
  LineChart,
  ReferenceLine,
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

function statusClass(status) {
  if (status === "Prejuízo") return "danger";
  if (status === "Margem baixa") return "warning";
  return "success";
}

function valueClass(row) {
  if (row.profit < 0) return "negative";
  if (row.status === "Margem baixa") return "warning-text";
  return "positive";
}

// Rótulos dos pontos importantes da tabela.
function rowMarkers(row) {
  return [
    row.isCurrent && "Atual",
    row.isBreakEven && "Equilíbrio",
    row.isTarget && "Alvo",
  ].filter(Boolean);
}

export default function Simulator({ onNavigate, onSaveProduct, product, products, settings }) {
  const [selectedProductId, setSelectedProductId] = useState(product.id);
  const [draft, setDraft] = useState(product);
  // Começa na margem-alvo das Premissas; aqui ela pode ser testada livremente.
  const [targetMargin, setTargetMargin] = useState(settings.targetMargin);
  const minProfit = settings.minProfit;

  // Tudo abaixo é DERIVADO do estado (draft + margem-alvo): não guardamos
  // resultados em useState, só recalculamos. Assim nunca ficam desatualizados.
  const metrics = calculateProduct(draft, draft.price, { targetMargin, minProfit });
  const simulationRows = useMemo(
    () => buildSimulationRows(draft, { targetMargin }),
    [draft, targetMargin]
  );
  const targetPrice = metrics.targetMarginPrice;
  const targetMetrics =
    targetPrice === null ? null : calculateProduct(draft, targetPrice, { targetMargin });
  const minProfitMetrics =
    metrics.minProfitPrice === null ? null : calculateProduct(draft, metrics.minProfitPrice);
  const currentPrice = Number(draft.price) || 0;
  const chartData = simulationRows.map((row) => ({
    price: row.price,
    profit: Number(row.profit.toFixed(2)),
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

  // Salva custos e preço exatamente como estão no formulário.
  function saveDraft() {
    onSaveProduct(draft);
  }

  // Aplica o preço-alvo, sempre pedindo confirmação e avisando se o preço cai.
  function applyTargetPrice() {
    if (targetPrice === null) return;

    const direction =
      targetPrice < currentPrice
        ? "\n\nAtenção: isso BAIXA o preço atual."
        : targetPrice > currentPrice
          ? "\n\nIsso aumenta o preço atual."
          : "";
    const confirmed = window.confirm(
      `Trocar o preço de ${formatCurrency(currentPrice)} para ${formatCurrency(targetPrice)}` +
        ` (margem de ${formatPercent(targetMargin)})?${direction}`
    );

    if (!confirmed) return;

    const updated = { ...draft, price: targetPrice };
    setDraft(updated);
    onSaveProduct(updated);
  }

  return (
    <AppShell activePage="simulator" onNavigate={onNavigate}>
      <section className="page-heading">
        <div>
          <h1>Simulador de Preço</h1>
          <p>Teste preços e descubra o mínimo para a margem que você quer.</p>
        </div>
        <div className="page-actions">
          <label className="sr-only" htmlFor="product-switcher">Produto</label>
          <select
            className="product-switcher"
            id="product-switcher"
            onChange={(event) => changeProduct(event.target.value)}
            value={selectedProductId}
          >
            {products.map((currentProduct) => (
              <option key={currentProduct.id} value={currentProduct.id}>
                {currentProduct.name}
              </option>
            ))}
          </select>
          <button className="ghost-action" onClick={saveDraft}>
            <Save size={18} />
            Salvar alterações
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
          <h3>Preço e custos</h3>
          <div className="form-grid">
            <label>Preço de venda atual<input type="number" step="0.01" min="0" value={draft.price} onChange={(event) => updateDraft("price", event.target.value)} /></label>
            <label>Custo do produto<input type="number" step="0.01" min="0" value={draft.productCost} onChange={(event) => updateDraft("productCost", event.target.value)} /></label>
            <label>Frete<input type="number" step="0.01" min="0" value={draft.shippingCost} onChange={(event) => updateDraft("shippingCost", event.target.value)} /></label>
            <label>Embalagem e outros<input type="number" step="0.01" min="0" value={draft.packagingCost} onChange={(event) => updateDraft("packagingCost", event.target.value)} /></label>
            <label>Taxa fixa do anúncio (R$)<input type="number" step="0.01" min="0" value={draft.adFee} onChange={(event) => updateDraft("adFee", event.target.value)} /></label>
            <label>Comissão (%)<input type="number" step="0.01" min="0" value={draft.commissionRate} onChange={(event) => updateDraft("commissionRate", event.target.value)} /></label>
          </div>
        </div>

        <div className="other-costs">
          <h3>Outros custos</h3>
          <label>Taxa de pagamento (%)
            <input type="number" step="0.01" min="0" max="100" value={draft.paymentRate} onChange={(event) => updateDraft("paymentRate", event.target.value)} />
          </label>
          <div className="other-costs__calc">
            <span>No preço atual:</span>
            <strong>{formatCurrency(metrics.paymentCost)}</strong>
          </div>
          <label>Imposto
            <select value={draft.taxMode} onChange={(event) => updateDraft("taxMode", event.target.value)}>
              <option value="fixo">Valor fixo (R$)</option>
              <option value="percentual">Percentual do preço (%)</option>
            </select>
          </label>
          {draft.taxMode === "percentual" ? (
            <label>Imposto (%)
              <input type="number" step="0.01" min="0" value={draft.taxRate} onChange={(event) => updateDraft("taxRate", event.target.value)} />
            </label>
          ) : (
            <label>Imposto (R$ por venda)
              <input type="number" step="0.01" min="0" value={draft.taxes} onChange={(event) => updateDraft("taxes", event.target.value)} />
            </label>
          )}
          <label>Reserva para devoluções (%)
            <input type="number" step="0.1" min="0" value={draft.returnRate} onChange={(event) => updateDraft("returnRate", event.target.value)} />
          </label>
          <label>Margem-alvo (%)
            <input type="number" step="1" min="0" max="99" value={targetMargin} onChange={(event) => setTargetMargin(event.target.value)} />
          </label>
          <p><Info size={15} /> Taxas digitadas manualmente. Confira os valores na fonte oficial do Mercado Livre.</p>
        </div>
      </section>

      <section className="simulator-layout">
        <div className="simulator-main sim-card">
          <div className="section-title">
            <div>
              <h2>Simulação de preços</h2>
              <p className="sim-subtitle">
                Da faixa abaixo do ponto de equilíbrio até acima do preço-alvo.
              </p>
            </div>
          </div>

          {simulationRows.length === 0 ? (
            <p className="tiny-note"><Info size={15} /> Informe preço ou custos para simular.</p>
          ) : (
            <table className="simulation-table">
              <thead>
                <tr>
                  <th>Preço de venda</th>
                  <th>Taxas e custos</th>
                  <th>Lucro por venda</th>
                  <th>Margem</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {simulationRows.map((row) => (
                  <tr className={row.isTarget ? "selected" : ""} key={row.price}>
                    <td>
                      {formatCurrency(row.price)}
                      {rowMarkers(row).map((marker) => (
                        <span className="row-marker" key={marker}>{marker}</span>
                      ))}
                    </td>
                    <td>{formatCurrency(row.totalCosts)}</td>
                    <td className={valueClass(row)}>{formatCurrency(row.profit)}</td>
                    <td className={valueClass(row)}>{formatPercent(row.margin)}</td>
                    <td><span className={`badge ${statusClass(row.status)}`}>{row.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="sim-chart-title">
            <h2>Lucro por venda em cada preço</h2>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData} margin={{ left: 0, right: 18, top: 10 }}>
              <XAxis
                dataKey="price"
                stroke="#8b95aa"
                tickFormatter={(value) => formatCurrency(value)}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#8b95aa"
                tickFormatter={(value) => `R$ ${value}`}
                tickLine={false}
                axisLine={false}
              />
              <ReferenceLine y={0} stroke="#8b95aa" strokeDasharray="4 4" />
              <Tooltip
                contentStyle={{ background: "#111a2b", border: "1px solid #253149", borderRadius: 12 }}
                formatter={(value) => [formatCurrency(value), "Lucro por venda"]}
                labelFormatter={(value) => `Preço ${formatCurrency(value)}`}
              />
              <Line type="monotone" dataKey="profit" stroke="#35e078" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <aside className="simulator-side">
          <section className="sim-card summary-box">
            <h2>Resumo</h2>
            {[
              ["Lucro no preço atual", formatCurrency(metrics.profit), metrics.profit < 0 ? "negative" : "positive"],
              ["Margem no preço atual", formatPercent(metrics.margin), metrics.profit < 0 ? "negative" : "positive"],
              ["Ponto de equilíbrio", formatCurrency(metrics.breakEven), ""],
              [`Preço para ${formatPercent(targetMargin)}`, formatCurrency(targetPrice), "positive"],
            ].map(([label, value, className]) => (
              <p key={label}><span>{label}</span><strong className={className}>{value}</strong></p>
            ))}
            <button
              className="primary-action"
              disabled={targetPrice === null || targetPrice === currentPrice}
              onClick={applyTargetPrice}
            >
              <Target size={18} />
              Aplicar preço-alvo
            </button>
          </section>

          <section className="sim-card recommendations">
            <h2>Recomendações</h2>
            <article className="green">
              <strong>Para margem de {formatPercent(targetMargin)}</strong>
              {targetMetrics ? (
                <p>Preço mínimo: {formatCurrency(targetPrice)}<br />Lucro por venda: {formatCurrency(targetMetrics.profit)}</p>
              ) : (
                <p>Impossível: as taxas somadas à margem chegam a 100% ou mais.</p>
              )}
            </article>
            <article className="yellow">
              <strong>Para lucro de {formatCurrency(minProfit)} por venda</strong>
              {minProfitMetrics ? (
                <p>Preço mínimo: {formatCurrency(metrics.minProfitPrice)}<br />Margem obtida: {formatPercent(minProfitMetrics.margin)}</p>
              ) : (
                <p>Impossível: as taxas chegam a 100% ou mais.</p>
              )}
            </article>
            <article className="purple">
              <strong>Antes de decidir</strong>
              <p>Compare o preço-alvo com o dos concorrentes. Se ficar muito acima, revise custo ou frete.</p>
            </article>
          </section>
        </aside>
      </section>

      <p className="sim-footer-note"><Info size={15} /> Os valores são estimativas baseadas nos custos informados manualmente.</p>
    </AppShell>
  );
}
