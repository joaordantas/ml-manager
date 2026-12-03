import { ChevronRight, Edit3, Save } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import {
  buildSimulationRows,
  calculateProduct,
  formatCurrency,
  formatPercent,
} from "../data/products";
import "./MarketplacePages.css";

const costColors = ["#35c96f", "#8b5cf6", "#f6bd2d", "#7c3aed", "#d946ef"];

export default function ProductDetails({ onNavigate, onSaveProduct, product, settings }) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(product);
  const options = { targetMargin: settings.targetMargin, minProfit: settings.minProfit };
  const metrics = calculateProduct(product, product.price, options);
  const simulationRows = buildSimulationRows(product, options);
  // Linha do preço-alvo (margem padrão). Pode não existir se as taxas forem >= 100%.
  const bestSimulation = simulationRows.find((row) => row.isTarget) || null;
  const costData = [
    { name: "Custo do Produto", value: product.productCost },
    { name: "Frete (Flex)", value: product.shippingCost },
    { name: "Comissão ML", value: metrics.commissionCost },
    { name: "Taxa de Anúncio", value: product.adFee },
    {
      name: "Outros Custos",
      value: product.packagingCost + metrics.taxCost + metrics.paymentCost + metrics.returnCost,
    },
  ].map((item, index) => ({ ...item, color: costColors[index] }));

  const editPreview = useMemo(() => calculateProduct(form), [form]);

  function updateForm(field, value) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  }

  function saveChanges() {
    onSaveProduct(form);
    setIsEditing(false);
  }

  return (
    <AppShell activePage="products" onNavigate={onNavigate}>
      <div className="breadcrumb">
        <button onClick={() => onNavigate("products")}>Produtos</button>
        <ChevronRight size={17} />
        <span>Detalhes do Produto</span>
      </div>

      <section className="details-layout">
        <div className="details-main">
          <section className="detail-hero detail-card">
            <div className="detail-photo">
              {product.emoji}
              <button className="icon-button" onClick={() => setIsEditing(true)}>
                <Edit3 size={15} />
              </button>
            </div>
            <div className="detail-hero__content">
              <div className="detail-title-row">
                <div>
                  <h1>
                    {product.name}
                    {product.isExample && <span className="example-badge">Exemplo</span>}
                    {product.stage === "candidato" && (
                      <span className="example-badge stage-badge">Candidato</span>
                    )}
                  </h1>
                  <span className="tag-purple">{product.category}</span>
                  <small>{product.code}</small>
                </div>
                <div className="detail-actions">
                  <button className="ghost-action" onClick={() => setIsEditing(true)}>
                    <Edit3 size={16} />
                    Editar
                  </button>
                </div>
              </div>

              <div className="detail-meta">
                <p><span>Status no ML:</span><strong className="positive">{product.statusMl}</strong></p>
                <p><span>Tipo de anúncio:</span><strong>{product.adType}</strong></p>
                <p><span>Categoria ML:</span><strong>{product.mlCategory}</strong></p>
                <p><span>Criado em:</span><strong>{product.createdAt}</strong></p>
              </div>
            </div>
          </section>

          {isEditing && (
            <section className="detail-card edit-costs-card">
              <div className="section-title">
                <div>
                  <h2>Editar produto e custos</h2>
                  <p className="sim-subtitle">
                    Prévia: {formatCurrency(editPreview.profit)} por venda · {formatPercent(editPreview.margin)}
                  </p>
                </div>
                <button className="primary-action" onClick={saveChanges}>
                  <Save size={17} />
                  Salvar alterações
                </button>
              </div>

              <div className="modal-grid inline-form">
                <label>Nome<input value={form.name} onChange={(event) => updateForm("name", event.target.value)} /></label>
                <label>Categoria<input value={form.category} onChange={(event) => updateForm("category", event.target.value)} /></label>
                <label>Emoji<input value={form.emoji} onChange={(event) => updateForm("emoji", event.target.value)} /></label>
                <label>Preço<input type="number" step="0.01" value={form.price} onChange={(event) => updateForm("price", event.target.value)} /></label>
                <label>Custo<input type="number" step="0.01" value={form.productCost} onChange={(event) => updateForm("productCost", event.target.value)} /></label>
                <label>Frete<input type="number" step="0.01" value={form.shippingCost} onChange={(event) => updateForm("shippingCost", event.target.value)} /></label>
                <label>Embalagem<input type="number" step="0.01" value={form.packagingCost} onChange={(event) => updateForm("packagingCost", event.target.value)} /></label>
                <label>Taxa fixa<input type="number" step="0.01" value={form.adFee} onChange={(event) => updateForm("adFee", event.target.value)} /></label>
                <label>Comissão %<input type="number" step="0.01" value={form.commissionRate} onChange={(event) => updateForm("commissionRate", event.target.value)} /></label>
                <label>Pagamento %<input type="number" step="0.01" value={form.paymentRate} onChange={(event) => updateForm("paymentRate", event.target.value)} /></label>
                <label>Imposto
                  <select value={form.taxMode} onChange={(event) => updateForm("taxMode", event.target.value)}>
                    <option value="fixo">Valor fixo (R$)</option>
                    <option value="percentual">Percentual do preço (%)</option>
                  </select>
                </label>
                {form.taxMode === "percentual" ? (
                  <label>Imposto (%)<input type="number" step="0.01" value={form.taxRate} onChange={(event) => updateForm("taxRate", event.target.value)} /></label>
                ) : (
                  <label>Imposto (R$)<input type="number" step="0.01" value={form.taxes} onChange={(event) => updateForm("taxes", event.target.value)} /></label>
                )}
                <label>Devoluções %<input type="number" step="0.1" value={form.returnRate} onChange={(event) => updateForm("returnRate", event.target.value)} /></label>
                <label>Etapa
                  <select value={form.stage} onChange={(event) => updateForm("stage", event.target.value)}>
                    <option value="candidato">Candidato</option>
                    <option value="ativo">Anúncio ativo</option>
                  </select>
                </label>
                <label>Vendas 30d<input type="number" step="1" value={form.sales30d} onChange={(event) => updateForm("sales30d", event.target.value)} /></label>
              </div>
            </section>
          )}

          <section className="detail-kpis detail-card">
            <article>
              <span>Preço de Venda</span>
              <strong>{formatCurrency(product.price)}</strong>
              <p>Preço atual cadastrado</p>
            </article>
            <article>
              <span>Lucro por Venda</span>
              <strong className={metrics.profit < 0 ? "negative" : "positive"}>
                {formatCurrency(metrics.profit)}
              </strong>
              <p>{metrics.status}</p>
            </article>
            <article>
              <span>Margem de Lucro</span>
              <strong className={metrics.margin < 0 ? "negative" : "positive"}>
                {formatPercent(metrics.margin)}
              </strong>
              <p>Sobre o preço de venda</p>
            </article>
            <article>
              <span>Vendas (30 dias)</span>
              <strong>{product.sales30d}</strong>
              <p>{formatCurrency(metrics.revenue30d)} faturados</p>
            </article>
          </section>

          {metrics.status === "Prejuízo" && (
            <section className="loss-alert">
              <div>!</div>
              <p>
                <strong>Este produto está dando prejuízo</strong>
                Aumente o preço ou revise seus custos.
              </p>
              <button onClick={() => onNavigate("simulator", product.id)}>
                Ver recomendações
              </button>
            </section>
          )}

          <section className="details-grid">
            <section className="detail-card performance-card">
              <h2>Resumo de Performance</h2>
              {[
                ["Lucro por venda", formatCurrency(metrics.profit)],
                ["Lucro estimado (30 dias)", formatCurrency(metrics.profit30d)],
                ["Margem", formatPercent(metrics.margin)],
                ["Ponto de equilíbrio", formatCurrency(metrics.breakEven)],
                ["Preço sugerido", formatCurrency(metrics.suggestedPrice)],
              ].map(([label, value]) => (
                <p key={label}>
                  <span>{label}</span>
                  <strong className={value.includes("-") ? "negative" : "positive"}>{value}</strong>
                </p>
              ))}
              <button onClick={() => onNavigate("simulator", product.id)}>
                Ver simulador completo <ChevronRight size={16} />
              </button>
            </section>
          </section>

          <section className="cost-layout detail-card">
            <div>
              <h2>Composição do Lucro por Venda</h2>
              <div className="cost-chart">
                <ResponsiveContainer width={240} height={220}>
                  <PieChart>
                    <Pie data={costData} dataKey="value" innerRadius={58} outerRadius={96} stroke="none">
                      {costData.map((item) => <Cell fill={item.color} key={item.name} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <span>Total de Custos</span>
                  <strong>{formatCurrency(metrics.totalCosts)}</strong>
                </div>
                <div className="cost-legend">
                  {costData.map((item) => (
                    <p key={item.name}>
                      <span style={{ background: item.color }} />
                      {item.name}
                      <strong>{formatCurrency(item.value)}</strong>
                    </p>
                  ))}
                </div>
              </div>
            </div>
            <div className="cost-detail">
              <h2>Detalhamento dos Custos</h2>
              {[
                ["Custo do Produto", product.productCost],
                ["Frete (Flex)", product.shippingCost],
                [`Taxa de Comissão (${product.commissionRate}%)`, metrics.commissionCost],
                ["Taxa de Anúncio", product.adFee],
                [`Taxa de Pagamento (${product.paymentRate}%)`, metrics.paymentCost],
                [
                  product.taxMode === "percentual" ? `Imposto (${product.taxRate}%)` : "Imposto",
                  metrics.taxCost,
                ],
                [`Reserva para devoluções (${product.returnRate}%)`, metrics.returnCost],
                ["Embalagem e outros", product.packagingCost],
              ].map(([label, value]) => (
                <p key={label}><span>{label}</span><strong>{formatCurrency(value)}</strong></p>
              ))}
              <p className="cost-total"><span>Total de Custos</span><strong>{formatCurrency(metrics.totalCosts)}</strong></p>
            </div>
          </section>
        </div>

        <aside className="details-side">
          <section className="detail-card sim-side">
            <h2>Simulador de Preço</h2>
            <p className="sim-subtitle">
              Preço mínimo para margem de {formatPercent(settings.targetMargin)}.
            </p>
            <label>
              Preço sugerido
              <input value={formatCurrency(bestSimulation?.price ?? null)} readOnly />
            </label>
            {bestSimulation && (
              <div className="estimate-grid">
                <article><span>Lucro estimado</span><strong className={bestSimulation.profit < 0 ? "negative" : "positive"}>{formatCurrency(bestSimulation.profit)}</strong></article>
                <article><span>Margem estimada</span><strong className={bestSimulation.profit < 0 ? "negative" : "positive"}>{formatPercent(bestSimulation.margin)}</strong></article>
              </div>
            )}
            <table className="mini-table">
              <tbody>
                {simulationRows.map((row) => (
                  <tr className={row.isTarget ? "selected" : ""} key={row.price}>
                    <td>{formatCurrency(row.price)}</td>
                    <td className={row.profit < 0 ? "negative" : "positive"}>{formatCurrency(row.profit)}</td>
                    <td className={row.margin < 0 ? "negative" : "positive"}>{formatPercent(row.margin)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button className="purple-action" onClick={() => onNavigate("simulator", product.id)}>
              Ver simulador completo
              <ChevronRight size={18} />
            </button>
          </section>
        </aside>
      </section>
    </AppShell>
  );
}
