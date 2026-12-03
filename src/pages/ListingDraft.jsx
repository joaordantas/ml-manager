import { Check, ChevronRight, Copy, FileText, Info, Save } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";
import StatusBadge from "../components/StatusBadge";
import { checklistProgress, LISTING_CHECKLIST, listingTemplate } from "../data/listing";
import { calculateProduct, formatCurrency, formatPercent } from "../data/products";
import { calcOptions } from "../data/settings";
import { pathFor } from "../routes";

// Rascunho de anúncio: título, descrição e checklist. Só fica guardado aqui;
// para publicar, copie o texto e publique você mesmo no marketplace.
export default function ListingDraft({ product, onSaveProduct, settings }) {
  const [draft, setDraft] = useState(product.listingDraft);
  const [copied, setCopied] = useState(null);
  const metrics = calculateProduct(product, product.price, calcOptions(settings));
  const progress = checklistProgress(draft);
  const hasChanges = JSON.stringify(draft) !== JSON.stringify(product.listingDraft);

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function toggle(key) {
    setDraft((current) => ({ ...current, checklist: { ...current.checklist, [key]: !current.checklist[key] } }));
  }

  function fillTemplate() {
    const hasText = draft.title.trim() || draft.description.trim();
    if (hasText && !window.confirm("Substituir o título e a descrição atuais pelo modelo?")) return;
    setDraft((current) => ({ ...current, ...listingTemplate(product) }));
  }

  function save() {
    const listingDraft = { ...draft, updatedAt: new Date().toISOString() };
    onSaveProduct({ ...product, listingDraft });
    setDraft(listingDraft);
  }

  async function copy(field) {
    try {
      await navigator.clipboard.writeText(draft[field]);
      setCopied(field);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied("erro");
    }
  }

  return (
    <AppShell>
      <nav aria-label="Caminho" className="breadcrumb">
        <Link to="/produtos">Produtos</Link>
        <ChevronRight aria-hidden="true" size={14} />
        <Link to={pathFor("product-details", product.id)}>{product.name}</Link>
        <ChevronRight aria-hidden="true" size={14} />
        <span>Rascunho de anúncio</span>
      </nav>

      <header className="page-header">
        <div>
          <div className="page-header__title">
            <h1>Rascunho de anúncio</h1>
            <span className="tag">Não publicado</span>
          </div>
          <p>{product.name}</p>
        </div>
        <div className="actions">
          {hasChanges && <span className="unsaved" role="status">Alterações não salvas</span>}
          <button className="btn btn--primary" disabled={!hasChanges} onClick={save} type="button">
            <Save aria-hidden="true" size={16} />
            Salvar rascunho
          </button>
        </div>
      </header>

      <p className="notice" role="note">
        <Info aria-hidden="true" size={18} />
        <span>
          O app não publica anúncios. Copie o texto e publique você mesmo, depois de conferir
          tudo. Confira também o limite de caracteres do título na página do marketplace.
        </span>
      </p>

      <div className="analysis">
        <div className="content">
          <section className="card">
            <div className="page-header__title">
              <h2>Texto</h2>
              <button className="btn" onClick={fillTemplate} type="button">
                <FileText aria-hidden="true" size={16} />
                Começar pelo modelo
              </button>
            </div>
            <label className="field">
              Título
              <input onChange={(event) => update("title", event.target.value)} value={draft.title} />
              <small className="num">{draft.title.length} caracteres</small>
            </label>
            <div className="actions">
              <button className="btn" disabled={!draft.title} onClick={() => copy("title")} type="button">
                {copied === "title" ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />}
                {copied === "title" ? "Copiado" : "Copiar título"}
              </button>
            </div>
            <label className="field">
              Descrição
              <textarea
                onChange={(event) => update("description", event.target.value)}
                rows={14}
                value={draft.description}
              />
            </label>
            <div className="actions">
              <button
                className="btn"
                disabled={!draft.description}
                onClick={() => copy("description")}
                type="button"
              >
                {copied === "description" ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />}
                {copied === "description" ? "Copiado" : "Copiar descrição"}
              </button>
              {copied === "erro" && (
                <span className="value--warn" role="status">
                  Não foi possível copiar. Selecione o texto e copie manualmente.
                </span>
              )}
            </div>
            {draft.description.includes("[") && (
              <p className="card__hint">Ainda há lacunas entre [colchetes] para preencher.</p>
            )}
          </section>
        </div>

        <aside aria-label="Antes de publicar" className="analysis__side">
          <section className="card">
            <div className="page-header__title">
              <h2>Antes de publicar</h2>
              <span className="tag">
                {progress.done}/{progress.total}
              </span>
            </div>
            <div className="result-list">
              <p className="result-row">
                <span>Preço atual</span>
                <strong>{formatCurrency(product.price)}</strong>
              </p>
              <p className="result-row">
                <span>Lucro por venda / margem</span>
                <strong>
                  {formatCurrency(metrics.profit)} · {formatPercent(metrics.margin)}
                </strong>
              </p>
              <StatusBadge status={metrics.status} />
            </div>
            <hr className="divider" />
            <fieldset className="checklist">
              <legend className="sr-only">Checklist</legend>
              {LISTING_CHECKLIST.map(({ key, label }) => (
                <label className="check" key={key}>
                  <input checked={draft.checklist[key]} onChange={() => toggle(key)} type="checkbox" />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            <p className="card__hint">
              Lista de lembretes, não regras oficiais. Consulte as regras do marketplace.
            </p>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
