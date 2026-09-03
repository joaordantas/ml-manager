import {
  ChevronRight,
  Edit3,
  ExternalLink,
  MoreVertical,
  Save,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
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

const historyLabels = ["02/05", "06/05", "10/05", "14/05", "18/05", "22/05", "26/05", "30/05", "01/06"];

const costColors = ["#35c96f", "#8b5cf6", "#f6bd2d", "#7c3aed", "#d946ef"];

export default function ProductDetails({ onNavigate, onSaveProduct, product }) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(product);
  const metrics = calculateProduct(product);
  const simulationRows = buildSimulationRows(product);
  const bestSimulation = simulationRows.find((row) => row.margin >= 20) || simulationRows.at(-1);
  const historyData = historyLabels.map((date, index) => ({
    date,
    value: metrics.profit + Math.sin(index * 1.8) * Math.max(1, Math.abs(metrics.profit) * 0.45),
  }));
  const costData = [
    { name: "Custo do Produto", value: product.productCost },
    { name: "Frete (Flex)", value: product.shippingCost },
    { name: "Comissão ML", value: metrics.commissionCost },
    { name: "Taxa de Anúncio", value: product.adFee },
    { name: "Outros Custos", value: product.packagingCost + product.taxes + metrics.paymentCost },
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
                  <h1>{product.name}</h1>
                  <span className="tag-purple">{product.category}</span>
                  <small>{product.code}</small>
                </div>
                <div className="detail-actions">
                  <button className="ghost-action">
                    Ver no Mercado Livre
                    <ExternalLink size={16} />
                  </button>
                  <button className="icon-button" onClick={() => setIsEditing(true)}>
                    <MoreVertical size={18} />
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
                <label>Impostos<input type="number" step="0.01" value={form.taxes} onChange={(event) => updateForm("taxes", event.target.value)} /></label>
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
            <section className="detail-card chart-card">
              <div className="section-title">
                <h2>Histórico de Lucro por Venda</h2>
                <button className="ghost-action">Últimos 30 dias</button>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={historyData} margin={{ left: -20, right: 10, top: 10 }}>
                  <defs>
                    <linearGradient id="lossGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={metrics.profit < 0 ? "#ff5555" : "#35c96f"} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={metrics.profit < 0 ? "#ff5555" : "#35c96f"} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#8b95aa" tickLine={false} axisLine={false} />
                  <YAxis stroke="#8b95aa" tickFormatter={(value) => `R$ ${Number(value).toFixed(0)}`} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "#111a2b", border: "1px solid #253149", borderRadius: 12 }} />
                  <Area type="monotone" dataKey="value" stroke={metrics.profit < 0 ? "#ff5555" : "#35c96f"} strokeWidth={3} fill="url(#lossGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </section>

            <section className="detail-card performance-card">
              <h2>Resumo de Performance</h2>
              {[
                ["Lucro médio (30 dias)", formatCurrency(metrics.profit)],
                ["Lucro total estimado", formatCurrency(metrics.profit30d)],
                ["Margem média", formatPercent(metrics.margin)],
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
                ["Embalagem, impostos e outros", product.packagingCost + product.taxes],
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
            <p className="sim-subtitle">Veja como o lucro varia alterando o preço de venda.</p>
            <label>
              Preço sugerido
              <input value={formatCurrency(bestSimulation.price)} readOnly />
            </label>
            <div className="estimate-grid">
              <article><span>Lucro estimado</span><strong>{formatCurrency(bestSimulation.profit)}</strong></article>
              <article><span>Margem estimada</span><strong>{formatPercent(bestSimulation.margin)}</strong></article>
            </div>
            <table className="mini-table">
              <tbody>
                {simulationRows.slice(0, 5).map((row) => (
                  <tr className={row.price === bestSimulation.price ? "selected" : ""} key={row.price}>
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
