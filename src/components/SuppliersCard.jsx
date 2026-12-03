import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { formatCurrency, formatPercent } from "../data/products";
import { normalizeSupplier, safeLink, supplierScenario } from "../data/suppliers";
import { valueClass } from "./statusStyles";

function Field({ label, value, onChange, type = "number", step = "0.01", placeholder }) {
  return (
    <label className="field">
      {label}
      <input
        min={type === "number" ? "0" : undefined}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        step={type === "number" ? step : undefined}
        type={type}
        value={value}
      />
    </label>
  );
}

// Fornecedores fazem parte do rascunho do produto: são salvos junto com
// "Salvar alterações". `onChange` recebe a lista nova inteira.
export default function SuppliersCard({ product, suppliers, options, onChange, onUseCost }) {
  const scenarios = suppliers.map((supplier) => supplierScenario(product, supplier, options));
  const profits = scenarios.map((scenario) => scenario.metrics.profit);
  const bestProfit = suppliers.length > 1 ? Math.max(...profits) : null;

  function update(id, field, value) {
    onChange(suppliers.map((supplier) => (supplier.id === id ? { ...supplier, [field]: value } : supplier)));
  }

  return (
    <section className="card">
      <h2>Fornecedores</h2>
      <p className="card__hint">
        Cadastre as ofertas que você encontrou. O lucro é calculado no preço de venda atual,
        trocando o custo do produto pelo preço + frete de cada fornecedor.
      </p>

      {suppliers.map((supplier, index) => {
        const { unitCost, upfrontCapital, metrics } = scenarios[index];
        const link = safeLink(supplier.link);
        const isBest = bestProfit !== null && metrics.profit === bestProfit && profits.filter((p) => p === bestProfit).length === 1;

        return (
          <fieldset className="fieldset" key={supplier.id}>
            <legend>
              {supplier.name || `Fornecedor ${index + 1}`}
              {isBest && <span className="tag tag--accent">Maior lucro</span>}
            </legend>
            <div className="fields">
              <Field label="Nome" onChange={(value) => update(supplier.id, "name", value)} type="text" value={supplier.name} />
              <Field label="Preço por unidade (R$)" onChange={(value) => update(supplier.id, "unitCost", value)} value={supplier.unitCost} />
              <Field label="Frete até você (R$/un.)" onChange={(value) => update(supplier.id, "inboundShipping", value)} value={supplier.inboundShipping} />
              <Field label="Prazo (dias)" onChange={(value) => update(supplier.id, "leadTimeDays", value)} step="1" value={supplier.leadTimeDays} />
              <Field label="Pedido mínimo (un.)" onChange={(value) => update(supplier.id, "minOrder", value)} step="1" value={supplier.minOrder} />
              <Field label="Link" onChange={(value) => update(supplier.id, "link", value)} placeholder="https://" type="url" value={supplier.link} />
            </div>
            <div className="result-list">
              <p className="result-row">
                <span>Custo por unidade</span>
                <strong>{formatCurrency(unitCost)}</strong>
              </p>
              <p className="result-row">
                <span>Lucro por venda / margem</span>
                <strong className={valueClass(metrics.status)}>
                  {formatCurrency(metrics.profit)} · {formatPercent(metrics.margin)}
                </strong>
              </p>
              <p className="result-row">
                <span>Dinheiro para o primeiro pedido</span>
                <strong>{formatCurrency(upfrontCapital)}</strong>
              </p>
            </div>
            <div className="actions">
              <button className="btn" onClick={() => onUseCost(unitCost)} type="button">
                Usar este custo no produto
              </button>
              {link && (
                <a className="btn" href={link} rel="noopener noreferrer" target="_blank">
                  <ExternalLink aria-hidden="true" size={16} />
                  Abrir link
                </a>
              )}
              <button
                aria-label={`Remover ${supplier.name || `fornecedor ${index + 1}`}`}
                className="btn btn--danger"
                onClick={() => onChange(suppliers.filter((item) => item.id !== supplier.id))}
                type="button"
              >
                <Trash2 aria-hidden="true" size={16} />
                Remover
              </button>
            </div>
          </fieldset>
        );
      })}

      <div className="actions">
        <button className="btn" onClick={() => onChange([...suppliers, normalizeSupplier()])} type="button">
          <Plus aria-hidden="true" size={16} />
          Adicionar fornecedor
        </button>
      </div>
    </section>
  );
}
