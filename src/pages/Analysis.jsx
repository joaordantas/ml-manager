import { ChevronRight, FileText, Info, Save, Target, Trash2, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppShell from "../components/AppShell";
import { ProductCostFields, ProductInfoFields } from "../components/ProductFields";
import StatusBadge from "../components/StatusBadge";
import SuppliersCard from "../components/SuppliersCard";
import { valueClass } from "../components/statusStyles";
import {
  buildSimulationRows,
  calculateProduct,
  formatCurrency,
  formatPercent,
  normalizeProduct,
} from "../data/products";
import { calculateAffiliate } from "../data/affiliate";
import { calcOptions } from "../data/settings";

// Cores fixas do gráfico (o SVG do recharts não lê as variáveis CSS com segurança).
const CHART = { line: "#60a5fa", grid: "#3a404a", text: "#9ba1a9", target: "#4ade80" };

// Para onde vai o dinheiro de cada venda, em grupos fáceis de entender.
function costGroups(product, metrics) {
  const marketplace = metrics.commissionCost + metrics.paymentCost + Number(product.adFee || 0);
  const others = metrics.taxCost + metrics.returnCost + Number(product.packagingCost || 0);

  return [
    { label: "Custo do produto", value: Number(product.productCost || 0), color: "#60a5fa" },
    { label: "Frete", value: Number(product.shippingCost || 0), color: "#93c5fd" },
    { label: "Taxas do marketplace", value: marketplace, color: "#64748b" },
    { label: "Impostos, devoluções e embalagem", value: others, color: "#475569" },
  ];
}

// Rótulos dos pontos importantes da tabela de simulação.
function rowMarkers(row) {
  return [row.isCurrent && "Atual", row.isBreakEven && "Equilíbrio", row.isTarget && "Alvo"].filter(
    Boolean
  );
}

// Análise = antigos "Detalhes do produto" + "Simulador" numa tela só.
// O rascunho (draft) é editado à vontade; nada é salvo até clicar em Salvar.
export default function Analysis({
  affiliates = [],
  product,
  onDeleteProduct,
  onSaveProduct,
  settings,
}) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(product);
  const [targetMargin, setTargetMargin] = useState(settings.targetMargin);
  const minProfit = settings.minProfit;

  // Tudo abaixo é DERIVADO de draft + margem-alvo: nada disso vai para o
  // useState, então nunca fica desatualizado.
  const options = { ...calcOptions(settings), targetMargin };
  const metrics = calculateProduct(draft, draft.price, options);
  const lowMarginThreshold = settings.lowMarginThreshold;
  const rows = useMemo(
    () => buildSimulationRows(draft, { targetMargin, lowMarginThreshold }),
    [draft, targetMargin, lowMarginThreshold]
  );
  const groups = costGroups(draft, metrics);
  const currentPrice = Number(draft.price) || 0;
  const targetPrice = metrics.targetMarginPrice;
  const savedPrice = product.price;
  const hasChanges =
    JSON.stringify(normalizeProduct(draft)) !== JSON.stringify(normalizeProduct(product));
  const barTotal = Math.max(currentPrice, metrics.totalCosts, 1);

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function save() {
    if (!String(draft.name).trim()) return;
    const priceDrops = currentPrice < savedPrice;
    if (
      priceDrops &&
      !window.confirm(
        `O preço vai baixar de ${formatCurrency(savedPrice)} para ${formatCurrency(currentPrice)}. Salvar mesmo assim?`
      )
    ) {
      return;
    }
    onSaveProduct(draft);
  }

  // Exclui depois de confirmar. O App mostra um aviso com "Desfazer".
  function remove() {
    if (!window.confirm(`Excluir "${product.name}"? Você poderá desfazer logo em seguida.`)) return;
    onDeleteProduct(product.id);
    navigate("/produtos");
  }

  // Põe o preço-alvo no formulário. Ainda não salva: o usuário vê o efeito
  // e decide. Se o preço for baixar, o Salvar pede confirmação.
  function applyTargetPrice() {
    if (targetPrice !== null) updateField("price", targetPrice);
  }

  return (
    <AppShell>
      <nav aria-label="Caminho" className="breadcrumb">
        <Link to="/produtos">Produtos</Link>
        <ChevronRight aria-hidden="true" size={14} />
        <span>Análise</span>
      </nav>

      <header className="page-header">
        <div>
          <div className="page-header__title">
            <h1>{product.name}</h1>
            {draft.stage === "candidato" && <span className="tag tag--accent">Candidato</span>}
            {product.isExample && <span className="tag">Exemplo</span>}
          </div>
          <p>Altere os valores e veja o resultado antes de salvar.</p>
        </div>
        <div className="actions">
          <Link className="btn" to={`/produtos/${encodeURIComponent(product.id)}/anuncio`}>
            <FileText aria-hidden="true" size={16} />
            Rascunho de anúncio
          </Link>
          {hasChanges && (
            <>
              <span className="unsaved" role="status">Alterações não salvas</span>
              <button className="btn" onClick={() => setDraft(product)} type="button">
                <Undo2 aria-hidden="true" size={16} />
                Descartar
              </button>
            </>
          )}
          <button className="btn btn--primary" disabled={!hasChanges} onClick={save} type="button">
            <Save aria-hidden="true" size={16} />
            Salvar alterações
          </button>
        </div>
      </header>

      <div className="analysis">
        <div className="content">
          <section className="card">
            <h2>Preço e custos</h2>
            <ProductCostFields onChange={updateField} value={draft} />
            <p className="card__hint">
              <Info aria-hidden="true" size={14} /> Taxas digitadas manualmente. Confira na
              fonte oficial do Mercado Livre.
            </p>
          </section>

          <section className="card">
            <h2>Simulação de preços</h2>
            <p className="card__hint">
              Da faixa abaixo do ponto de equilíbrio até acima do preço para{" "}
              {formatPercent(targetMargin)} de margem.
            </p>

            {rows.length === 0 ? (
              <p className="empty">Informe preço ou custos para simular.</p>
            ) : (
              <>
                <div className="table-wrap">
                  <table className="table table--stack">
                    <thead>
                      <tr>
                        <th scope="col">Preço</th>
                        <th className="num" scope="col">Lucro por venda</th>
                        <th className="num" scope="col">Margem</th>
                        <th scope="col">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr className={row.isTarget ? "is-highlight" : ""} key={row.price}>
                          <td>
                            <div className="table__tags">
                              <span className="num">{formatCurrency(row.price)}</span>
                              {rowMarkers(row).map((marker) => (
                                <span className="tag tag--accent" key={marker}>{marker}</span>
                              ))}
                            </div>
                          </td>
                          <td className={`num ${valueClass(row.status)}`} data-label="Lucro">
                            {formatCurrency(row.profit)}
                          </td>
                          <td className={`num ${valueClass(row.status)}`} data-label="Margem">
                            {formatPercent(row.margin)}
                          </td>
                          <td data-label="Status">
                            <StatusBadge status={row.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <h3 className="card__hint">Lucro por venda em cada preço</h3>
                <div aria-hidden="true">
                  <ResponsiveContainer height={220} width="100%">
                    <LineChart data={rows} margin={{ left: 8, right: 16, top: 8 }}>
                      <XAxis
                        axisLine={false}
                        dataKey="price"
                        stroke={CHART.text}
                        tickFormatter={(value) => `R$ ${Math.round(value)}`}
                        tickLine={false}
                      />
                      <YAxis
                        axisLine={false}
                        stroke={CHART.text}
                        tickFormatter={(value) => `R$ ${Math.round(value)}`}
                        tickLine={false}
                        width={56}
                      />
                      <ReferenceLine stroke={CHART.grid} strokeDasharray="4 4" y={0} />
                      {targetPrice !== null && (
                        <ReferenceLine stroke={CHART.target} strokeDasharray="4 4" x={targetPrice} />
                      )}
                      <Tooltip
                        contentStyle={{ background: "#1b1f26", border: "1px solid #3a404a", borderRadius: 8 }}
                        formatter={(value) => [formatCurrency(value), "Lucro por venda"]}
                        labelFormatter={(value) => `Preço ${formatCurrency(value)}`}
                      />
                      <Line dataKey="profit" dot={false} stroke={CHART.line} strokeWidth={2} type="monotone" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </section>

          <SuppliersCard
            onChange={(suppliers) => updateField("suppliers", suppliers)}
            onUseCost={(cost) => updateField("productCost", cost)}
            options={options}
            product={draft}
            suppliers={draft.suppliers ?? []}
          />

          <section className="card">
            <h2>Produto</h2>
            <ProductInfoFields onChange={updateField} value={draft} />
            <div className="actions">
              <button className="btn btn--danger" onClick={remove} type="button">
                <Trash2 aria-hidden="true" size={16} />
                Excluir produto
              </button>
            </div>
          </section>
        </div>

        <aside aria-label="Resultado" className="analysis__side">
          <section className="card" aria-live="polite">
            <div className="page-header__title">
              <h2>Resultado</h2>
              <StatusBadge status={metrics.status} />
            </div>
            <div className="result-list">
              <p className="result-row result-row--big">
                <span>Lucro por venda</span>
                <strong className={valueClass(metrics.status)}>{formatCurrency(metrics.profit)}</strong>
              </p>
              <p className="result-row">
                <span>Margem</span>
                <strong className={valueClass(metrics.status)}>{formatPercent(metrics.margin)}</strong>
              </p>
              <p className="result-row">
                <span>Lucro estimado em 30 dias</span>
                <strong>{formatCurrency(metrics.profit30d)}</strong>
              </p>
            </div>

            <hr className="divider" />

            <div className="result-list">
              <p className="result-row">
                <span>Ponto de equilíbrio</span>
                <strong>{formatCurrency(metrics.breakEven)}</strong>
              </p>
              <p className="result-row">
                <span>Preço para lucro de {formatCurrency(minProfit)}</span>
                <strong>{formatCurrency(metrics.minProfitPrice)}</strong>
              </p>
              <label className="field">
                Margem-alvo (%)
                <input
                  max="99"
                  min="0"
                  onChange={(event) => setTargetMargin(event.target.value)}
                  step="1"
                  type="number"
                  value={targetMargin}
                />
              </label>
              <p className="result-row result-row--big">
                <span>Preço mínimo</span>
                <strong>{formatCurrency(targetPrice)}</strong>
              </p>
              {targetPrice === null && (
                <p className="card__hint">Impossível: taxas somadas à margem chegam a 100%.</p>
              )}
            </div>

            <button
              className="btn btn--block"
              disabled={targetPrice === null || targetPrice === currentPrice}
              onClick={applyTargetPrice}
              type="button"
            >
              <Target aria-hidden="true" size={16} />
              Usar este preço
            </button>
          </section>

          <section className="card">
            <h2>Para onde vai o preço</h2>
            <div className="cost-bar" role="img" aria-label="Distribuição dos custos sobre o preço">
              {groups.map((group) => (
                <i
                  key={group.label}
                  style={{ width: `${(group.value / barTotal) * 100}%`, background: group.color }}
                />
              ))}
              {metrics.profit > 0 && (
                <i style={{ width: `${(metrics.profit / barTotal) * 100}%`, background: "#4ade80" }} />
              )}
            </div>
            <div className="cost-legend">
              <ul>
                {groups.map((group) => (
                  <li key={group.label}>
                    <span className="swatch" style={{ background: group.color }} />
                    {group.label}
                    <span className="num">{formatCurrency(group.value)}</span>
                  </li>
                ))}
                <li>
                  <span className="swatch" style={{ background: metrics.profit > 0 ? "#4ade80" : "transparent" }} />
                  {metrics.profit >= 0 ? "Lucro" : "Falta para empatar"}
                  <span className={`num ${valueClass(metrics.status)}`}>
                    {formatCurrency(Math.abs(metrics.profit))}
                  </span>
                </li>
              </ul>
            </div>
          </section>
          <section className="card">
            <h2>Vender ou afiliar?</h2>
            <div className="result-list">
              <p className="result-row">
                <span>Revenda: lucro por venda</span>
                <strong className={valueClass(metrics.status)}>{formatCurrency(metrics.profit)}</strong>
              </p>
              <p className="result-row">
                <span>Revenda: lucro em 30 dias</span>
                <strong>{formatCurrency(metrics.profit30d)}</strong>
              </p>
              {affiliates.map((item) => {
                const result = calculateAffiliate(item, { lowMarginThreshold: settings.lowMarginThreshold });
                return (
                  <div className="result-list" key={item.id}>
                    <hr className="divider" />
                    <p className="result-row">
                      <span>
                        Afiliado (<Link to={`/afiliados/${item.id}`}>{item.program || item.name}</Link>):
                        comissão por venda
                      </span>
                      <strong>{formatCurrency(result.commissionPerSale)}</strong>
                    </p>
                    <p className="result-row">
                      <span>Afiliado: lucro estimado por mês</span>
                      <strong className={valueClass(result.status)}>{formatCurrency(result.profit)}</strong>
                    </p>
                  </div>
                );
              })}
            </div>
            <p className="card__hint">
              Revenda exige comprar estoque ou pagar o fornecedor; afiliado não, mas depende de
              gerar cliques. Compare os valores do mês, não só os por venda.
            </p>
            <Link className="btn" to={`/afiliados/novo?produto=${encodeURIComponent(product.id)}`}>
              {affiliates.length ? "Outra oportunidade de afiliado" : "Simular como afiliado"}
            </Link>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
