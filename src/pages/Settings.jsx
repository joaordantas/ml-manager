import { Download, Info, Plus, Save, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import AppShell from "../components/AppShell";
import { formatCurrency } from "../data/products";
import { isRateVerified, normalizeSettings, totalFixedCosts } from "../data/settings";
import { buildBackup, parseBackup } from "../data/storage";

const rateFields = [
  ["commissionRate", "Comissão de venda (%)"],
  ["paymentRate", "Taxa de pagamento (%)"],
];

function RateEditor({ field, label, rate, onChange }) {
  const verified = isRateVerified(rate);

  return (
    <fieldset className="fieldset">
      <legend>
        {label}
        <span className={`status ${verified ? "status--ok" : "status--warn"}`}>
          {verified ? "Conferida" : "Não conferida"}
        </span>
      </legend>
      <div className="fields">
        <label className="field">
          Valor (%)
          <input
            max="100"
            min="0"
            onChange={(event) => onChange(field, "value", event.target.value)}
            step="0.01"
            type="number"
            value={rate.value}
          />
        </label>
        <label className="field">
          Fonte (link ou nome da página)
          <input
            onChange={(event) => onChange(field, "source", event.target.value)}
            placeholder="Ex.: página oficial de tarifas"
            value={rate.source}
          />
        </label>
        <label className="field">
          Conferida em
          <input
            onChange={(event) => onChange(field, "checkedAt", event.target.value)}
            type="date"
            value={rate.checkedAt}
          />
        </label>
      </div>
    </fieldset>
  );
}

export default function Settings({
  affiliates,
  onChangeSettings,
  onReplaceAllData,
  products,
  settings,
}) {
  // Rascunho local: o usuário edita à vontade e só grava ao clicar em Salvar.
  const [draft, setDraft] = useState(settings);
  const [message, setMessage] = useState(null);
  const fileInputRef = useRef(null);
  const hasChanges = JSON.stringify(draft) !== JSON.stringify(settings);

  function updateRate(field, key, value) {
    setDraft((current) => ({ ...current, [field]: { ...current[field], [key]: value } }));
  }

  function updateValue(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function updateFixedCost(id, key, value) {
    setDraft((current) => ({
      ...current,
      fixedCosts: current.fixedCosts.map((item) => (item.id === id ? { ...item, [key]: value } : item)),
    }));
  }

  function addFixedCost() {
    setDraft((current) => ({
      ...current,
      fixedCosts: [...current.fixedCosts, { id: crypto.randomUUID(), name: "", value: 0 }],
    }));
  }

  function removeFixedCost(id) {
    setDraft((current) => ({
      ...current,
      fixedCosts: current.fixedCosts.filter((item) => item.id !== id),
    }));
  }

  function saveDraft() {
    const normalized = normalizeSettings(draft);
    onChangeSettings(normalized);
    setDraft(normalized);
    setMessage({ type: "ok", text: "Premissas salvas." });
  }

  function exportBackup() {
    const backup = buildBackup(products, settings, new Date(), affiliates);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ml-manager-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage({ type: "ok", text: `Backup gerado com ${products.length} produto(s).` });
  }

  async function importBackup(event) {
    const file = event.target.files?.[0];
    event.target.value = ""; // permite escolher o mesmo arquivo de novo
    if (!file) return;

    try {
      const restored = parseBackup(await file.text());
      const confirmed = window.confirm(
        `Substituir os ${products.length} produto(s) atuais pelos ${restored.products.length} do arquivo?` +
          (restored.settings ? " As premissas também serão substituídas." : "") +
          (restored.affiliates ? ` E ${restored.affiliates.length} oportunidade(s) de afiliado.` : "") +
          "\n\nDica: exporte um backup antes, se quiser guardar os dados atuais."
      );
      if (!confirmed) return;

      onReplaceAllData(restored.products, restored.settings, restored.affiliates);
      if (restored.settings) setDraft(restored.settings);
      setMessage({ type: "ok", text: `${restored.products.length} produto(s) importado(s).` });
    } catch (error) {
      setMessage({ type: "bad", text: error.message });
    }
  }

  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Premissas</h1>
          <p>Valores padrão usados em produtos novos e nas recomendações de preço.</p>
        </div>
        <button className="btn btn--primary" disabled={!hasChanges} onClick={saveDraft} type="button">
          <Save aria-hidden="true" size={16} />
          Salvar premissas
        </button>
      </header>

      {message && (
        <p className={`notice notice--${message.type}`} role="status">
          {message.text}
        </p>
      )}

      <section className="card">
        <h2>Taxas padrão</h2>
        <p className="card__hint">
          Estes valores NÃO são oficiais. Confira na fonte do Mercado Livre e anote de onde
          tirou e quando. A comissão muda por categoria e tipo de anúncio, e pode ser que a
          taxa de pagamento já esteja incluída nela. Mudar aqui só afeta produtos novos.
        </p>
        {rateFields.map(([field, label]) => (
          <RateEditor field={field} key={field} label={label} onChange={updateRate} rate={draft[field]} />
        ))}
      </section>

      <section className="card">
        <h2>Recomendações</h2>
        <div className="fields">
          <label className="field">
            Margem-alvo padrão (%)
            <input
              max="99"
              min="0"
              onChange={(event) => updateValue("targetMargin", event.target.value)}
              step="1"
              type="number"
              value={draft.targetMargin}
            />
          </label>
          <label className="field">
            Lucro mínimo por venda (R$)
            <input
              min="0"
              onChange={(event) => updateValue("minProfit", event.target.value)}
              step="0.01"
              type="number"
              value={draft.minProfit}
            />
          </label>
          <label className="field">
            "Margem baixa" abaixo de (%)
            <input
              max="99"
              min="0"
              onChange={(event) => updateValue("lowMarginThreshold", event.target.value)}
              step="1"
              type="number"
              value={draft.lowMarginThreshold}
            />
          </label>
        </div>
      </section>

      <section className="card">
        <h2>Custos fixos do mês</h2>
        <p className="card__hint">
          Gastos que existem mesmo sem vender (contador, ferramentas, internet). Eles não
          entram no lucro de cada produto: aparecem só no resultado do mês, no Início.
        </p>
        {draft.fixedCosts.length === 0 ? (
          <p className="card__hint">Nenhum custo fixo cadastrado.</p>
        ) : (
          <div className="content">
            {draft.fixedCosts.map((item, index) => (
              <div className="fixed-cost-row" key={item.id}>
                <label className="field">
                  Nome
                  <input
                    onChange={(event) => updateFixedCost(item.id, "name", event.target.value)}
                    placeholder={`Custo ${index + 1}`}
                    value={item.name}
                  />
                </label>
                <label className="field">
                  Valor por mês (R$)
                  <input
                    min="0"
                    onChange={(event) => updateFixedCost(item.id, "value", event.target.value)}
                    step="0.01"
                    type="number"
                    value={item.value}
                  />
                </label>
                <button
                  aria-label={`Remover ${item.name || `custo ${index + 1}`}`}
                  className="icon-btn"
                  onClick={() => removeFixedCost(item.id)}
                  type="button"
                >
                  <Trash2 aria-hidden="true" size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="actions">
          <button className="btn" onClick={addFixedCost} type="button">
            <Plus aria-hidden="true" size={16} />
            Adicionar custo fixo
          </button>
          <span className="card__hint">
            Total: <strong className="num">{formatCurrency(totalFixedCosts(normalizeSettings(draft)))}</strong> por mês
          </span>
        </div>
      </section>

      <section className="card">
        <h2>Backup dos dados</h2>
        <p className="card__hint">
          Seus dados ficam só neste navegador. Limpar os dados do navegador apaga tudo.
          Exporte um arquivo de backup de vez em quando.
        </p>
        <div className="actions">
          <button className="btn" onClick={exportBackup} type="button">
            <Download aria-hidden="true" size={16} />
            Exportar backup (.json)
          </button>
          <button className="btn" onClick={() => fileInputRef.current?.click()} type="button">
            <Upload aria-hidden="true" size={16} />
            Importar backup
          </button>
          <input
            accept="application/json,.json"
            aria-label="Arquivo de backup"
            className="sr-only"
            onChange={importBackup}
            ref={fileInputRef}
            tabIndex={-1}
            type="file"
          />
        </div>
        <p className="card__hint">
          <Info aria-hidden="true" size={14} /> Uma cópia dos seus produtos de antes da
          reformulação está guardada no navegador como "ml-manager-products-backup-v1".
        </p>
      </section>
    </AppShell>
  );
}
