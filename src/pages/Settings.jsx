import { Download, Info, Save, Upload } from "lucide-react";
import { useRef, useState } from "react";
import AppShell from "../components/AppShell";
import { isRateVerified, normalizeSettings } from "../data/settings";
import { buildBackup, parseBackup } from "../data/storage";
import "./MarketplacePages.css";

const rateFields = [
  ["commissionRate", "Comissão de venda (%)"],
  ["paymentRate", "Taxa de pagamento (%)"],
];

function RateEditor({ field, label, rate, onChange }) {
  const verified = isRateVerified(rate);

  return (
    <fieldset className="settings-rate">
      <legend>
        {label}
        <span className={`badge ${verified ? "success" : "warning"}`}>
          {verified ? "Conferida" : "Não conferida"}
        </span>
      </legend>
      <div className="form-grid">
        <label>
          Valor
          <input
            min="0"
            max="100"
            onChange={(event) => onChange(field, "value", event.target.value)}
            step="0.01"
            type="number"
            value={rate.value}
          />
        </label>
        <label>
          Fonte (link ou nome da página)
          <input
            onChange={(event) => onChange(field, "source", event.target.value)}
            placeholder="Ex.: página oficial de tarifas do Mercado Livre"
            value={rate.source}
          />
        </label>
        <label>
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
  onChangeSettings,
  onNavigate,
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

  function saveDraft() {
    const normalized = normalizeSettings(draft);
    onChangeSettings(normalized);
    setDraft(normalized);
    setMessage({ type: "success", text: "Premissas salvas." });
  }

  function exportBackup() {
    const backup = buildBackup(products, settings);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ml-manager-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage({ type: "success", text: `Backup gerado com ${products.length} produto(s).` });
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
          "\n\nDica: exporte um backup antes, se quiser guardar os dados atuais."
      );
      if (!confirmed) return;

      onReplaceAllData(restored.products, restored.settings);
      if (restored.settings) setDraft(restored.settings);
      setMessage({ type: "success", text: `${restored.products.length} produto(s) importado(s).` });
    } catch (error) {
      setMessage({ type: "danger", text: error.message });
    }
  }

  return (
    <AppShell activePage="settings" onNavigate={onNavigate}>
      <section className="page-heading">
        <div>
          <h1>Premissas</h1>
          <p>Valores padrão usados em produtos novos e nas recomendações de preço.</p>
        </div>
        <div className="page-actions">
          <button className="primary-action" disabled={!hasChanges} onClick={saveDraft}>
            <Save size={18} />
            Salvar premissas
          </button>
        </div>
      </section>

      {message && (
        <p className={`settings-message settings-message--${message.type}`} role="status">
          {message.text}
        </p>
      )}

      <section className="sim-card settings-section">
        <h2>Taxas padrão</h2>
        <p className="sim-subtitle">
          Estes valores NÃO são oficiais. Confira na fonte do Mercado Livre e anote de onde
          tirou e quando. A comissão muda por categoria e tipo de anúncio, e pode ser que a
          taxa de pagamento já esteja incluída nela. Mudar aqui só afeta produtos novos.
        </p>
        {rateFields.map(([field, label]) => (
          <RateEditor
            field={field}
            key={field}
            label={label}
            onChange={updateRate}
            rate={draft[field]}
          />
        ))}
      </section>

      <section className="sim-card settings-section">
        <h2>Recomendações</h2>
        <div className="form-grid">
          <label>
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
          <label>
            Lucro mínimo por venda (R$)
            <input
              min="0"
              onChange={(event) => updateValue("minProfit", event.target.value)}
              step="0.01"
              type="number"
              value={draft.minProfit}
            />
          </label>
        </div>
      </section>

      <section className="sim-card settings-section">
        <h2>Backup dos dados</h2>
        <p className="sim-subtitle">
          Seus dados ficam só neste navegador (localStorage). Limpar os dados do navegador
          apaga tudo. Exporte um arquivo de backup de vez em quando.
        </p>
        <div className="page-actions">
          <button className="ghost-action" onClick={exportBackup}>
            <Download size={18} />
            Exportar backup (.json)
          </button>
          <button className="ghost-action" onClick={() => fileInputRef.current?.click()}>
            <Upload size={18} />
            Importar backup
          </button>
          <input
            accept="application/json,.json"
            aria-label="Arquivo de backup"
            className="sr-only"
            onChange={importBackup}
            ref={fileInputRef}
            type="file"
          />
        </div>
        <p className="tiny-note">
          <Info size={15} /> Antes desta versão, uma cópia automática dos seus produtos foi
          guardada no navegador com o nome "ml-manager-products-backup-v1".
        </p>
      </section>
    </AppShell>
  );
}
