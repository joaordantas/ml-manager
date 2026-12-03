import { ChevronRight, Info, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import StatusBadge from "../components/StatusBadge";
import { valueClass } from "../components/statusStyles";
import { calculateAffiliate, isCommissionVerified, normalizeAffiliate } from "../data/affiliate";
import { formatCurrency, formatPercent } from "../data/products";

function NumberField({ label, field, value, onChange, step = "0.01", hint }) {
  return (
    <label className="field">
      {label}
      <input
        inputMode="decimal"
        min="0"
        onChange={(event) => onChange(field, event.target.value)}
        step={step}
        type="number"
        value={value}
      />
      {hint && <small>{hint}</small>}
    </label>
  );
}

// Cadastro e edição de uma oportunidade de afiliado, com o resultado ao lado.
// `affiliate` vazio = cadastro novo. ?produto=<id> liga a um produto existente.
export default function AffiliateEditor({ affiliate, products, settings, onSave, onDelete }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [draft, setDraft] = useState(() => {
    if (affiliate) return affiliate;
    const linked = products.find((product) => product.id === searchParams.get("produto"));
    return normalizeAffiliate(linked ? { name: linked.name, price: linked.price, productId: linked.id } : {});
  });
  const isNew = !affiliate;
  const result = calculateAffiliate(draft, { lowMarginThreshold: settings.lowMarginThreshold });
  const verified = isCommissionVerified(draft);

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!draft.name.trim()) return;
    const saved = normalizeAffiliate({ ...draft, name: draft.name.trim() });
    onSave(saved);
    navigate("/afiliados");
  }

  function remove() {
    if (!window.confirm(`Excluir "${draft.name}"? Você poderá desfazer logo em seguida.`)) return;
    onDelete(draft.id);
    navigate("/afiliados");
  }

  return (
    <AppShell>
      <nav aria-label="Caminho" className="breadcrumb">
        <Link to="/afiliados">Afiliados</Link>
        <ChevronRight aria-hidden="true" size={14} />
        <span>{isNew ? "Nova oportunidade" : draft.name}</span>
      </nav>

      <form className="content" onSubmit={submit}>
        <header className="page-header">
          <div>
            <h1>{isNew ? "Nova oportunidade" : affiliate.name}</h1>
            <p>Tudo por mês. Cliques e conversão são estimativas suas.</p>
          </div>
          <div className="actions">
            <button className="btn btn--primary" type="submit">
              <Save aria-hidden="true" size={16} />
              Salvar
            </button>
          </div>
        </header>

        <div className="analysis">
          <div className="content">
            <section className="card">
              <h2>Oportunidade</h2>
              <div className="fields">
                <label className="field field--wide">
                  Nome
                  <input
                    autoFocus={isNew}
                    onChange={(event) => update("name", event.target.value)}
                    required
                    value={draft.name}
                  />
                </label>
                <label className="field">
                  Programa de afiliados
                  <input
                    onChange={(event) => update("program", event.target.value)}
                    placeholder="Ex.: nome do programa"
                    value={draft.program}
                  />
                </label>
                <label className="field">
                  Ligado ao produto
                  <select
                    onChange={(event) => update("productId", event.target.value || null)}
                    value={draft.productId ?? ""}
                  >
                    <option value="">Nenhum</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </label>
                <NumberField field="price" label="Preço do produto (R$)" onChange={update} value={draft.price} />
              </div>
            </section>

            <section className="card">
              <div className="page-header__title">
                <h2>Comissão</h2>
                <span className={`status ${verified ? "status--ok" : "status--warn"}`}>
                  {verified ? "Conferida" : "Não conferida"}
                </span>
              </div>
              <div className="fields">
                <NumberField field="commissionRate" label="Comissão (%)" onChange={update} value={draft.commissionRate} />
                <label className="field">
                  Fonte
                  <input
                    onChange={(event) => update("commissionSource", event.target.value)}
                    placeholder="Página do programa"
                    value={draft.commissionSource}
                  />
                </label>
                <label className="field">
                  Conferida em
                  <input
                    onChange={(event) => update("commissionCheckedAt", event.target.value)}
                    type="date"
                    value={draft.commissionCheckedAt}
                  />
                </label>
              </div>
            </section>

            <section className="card">
              <h2>Tráfego (estimativa)</h2>
              <div className="fields">
                <NumberField field="clicks" label="Cliques por mês" onChange={update} step="1" value={draft.clicks} />
                <NumberField field="conversionRate" label="Conversão (%)" onChange={update} value={draft.conversionRate} />
                <label className="field">
                  Tipo de tráfego
                  <select onChange={(event) => update("trafficType", event.target.value)} value={draft.trafficType}>
                    <option value="pago">Pago (anúncios)</option>
                    <option value="organico">Orgânico (sem pagar por clique)</option>
                  </select>
                </label>
                {draft.trafficType === "pago" && (
                  <NumberField field="cpc" label="Custo por clique (R$)" onChange={update} value={draft.cpc} />
                )}
                <NumberField
                  field="otherCosts"
                  label="Outros custos por mês (R$)"
                  onChange={update}
                  value={draft.otherCosts}
                />
              </div>
            </section>

            {!isNew && (
              <div className="actions">
                <button className="btn btn--danger" onClick={remove} type="button">
                  <Trash2 aria-hidden="true" size={16} />
                  Excluir oportunidade
                </button>
              </div>
            )}
          </div>

          <aside aria-label="Resultado" className="analysis__side">
            <section className="card" aria-live="polite">
              <div className="page-header__title">
                <h2>Resultado (estimativa)</h2>
                <StatusBadge status={result.status} />
              </div>
              <div className="result-list">
                <p className="result-row">
                  <span>Comissão por venda</span>
                  <strong>{formatCurrency(result.commissionPerSale)}</strong>
                </p>
                <p className="result-row">
                  <span>Vendas por mês</span>
                  <strong>{result.sales.toFixed(1).replace(".", ",")}</strong>
                </p>
                <p className="result-row">
                  <span>Receita de comissões</span>
                  <strong>{formatCurrency(result.revenue)}</strong>
                </p>
                <p className="result-row">
                  <span>Custo de tráfego</span>
                  <strong>− {formatCurrency(result.trafficCost)}</strong>
                </p>
                <p className="result-row">
                  <span>Outros custos</span>
                  <strong>− {formatCurrency(result.otherCosts)}</strong>
                </p>
                <hr className="divider" />
                <p className="result-row result-row--big">
                  <span>Lucro por mês</span>
                  <strong className={valueClass(result.status)}>{formatCurrency(result.profit)}</strong>
                </p>
                <p className="result-row">
                  <span>Margem sobre a comissão</span>
                  <strong className={valueClass(result.status)}>{formatPercent(result.margin)}</strong>
                </p>
              </div>

              <hr className="divider" />

              <div className="result-list">
                <p className="result-row">
                  <span>Ganho por clique (EPC)</span>
                  <strong>{formatCurrency(result.epc)}</strong>
                </p>
                <p className="result-row result-row--big">
                  <span>CPC máximo</span>
                  <strong>{formatCurrency(result.maxCpc)}</strong>
                </p>
                <p className="card__hint">
                  <Info aria-hidden="true" size={14} /> Pagando mais que isso por clique, você
                  perde dinheiro (já descontados os outros custos).
                </p>
              </div>
            </section>
          </aside>
        </div>
      </form>
    </AppShell>
  );
}
