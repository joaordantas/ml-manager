import { ChevronRight, Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { CSV_COLUMNS, csvTemplate, csvToProducts } from "../data/csv";
import { formatCurrency } from "../data/products";
import { downloadFile } from "../utils/download";

// Importa produtos de uma planilha. Primeiro mostra uma prévia (o que entra e
// quais linhas foram ignoradas); só adiciona depois da confirmação.
export default function ImportCsv({ onAddProducts, settings }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [result, setResult] = useState(null);
  const [fileName, setFileName] = useState("");

  async function readFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setFileName(file.name);
    setResult(
      csvToProducts(await file.text(), {
        commissionRate: settings.commissionRate.value,
        paymentRate: settings.paymentRate.value,
      })
    );
  }

  function confirmImport() {
    onAddProducts(result.products);
    navigate("/produtos");
  }

  return (
    <AppShell>
      <nav aria-label="Caminho" className="breadcrumb">
        <Link to="/produtos">Produtos</Link>
        <ChevronRight aria-hidden="true" size={14} />
        <span>Importar CSV</span>
      </nav>

      <header className="page-header">
        <div>
          <h1>Importar planilha (CSV)</h1>
          <p>Os produtos do arquivo são adicionados aos atuais. Nada é apagado.</p>
        </div>
      </header>

      <section className="card">
        <h2>1. Prepare o arquivo</h2>
        <p className="card__hint">
          Use ponto e vírgula entre colunas. Números podem ter vírgula decimal (89,90).
          Obrigatórias: nome, preco e custo_produto. Comissão e pagamento vazios usam os
          valores das Premissas. Linhas com erro são ignoradas e listadas abaixo.
        </p>
        <p className="card__hint">
          Colunas: <code>{CSV_COLUMNS.map((column) => column.header).join(";")}</code>
        </p>
        <div className="actions">
          <button
            className="btn"
            onClick={() => downloadFile(csvTemplate(), "modelo-produtos.csv", "text/csv;charset=utf-8")}
            type="button"
          >
            <Download aria-hidden="true" size={16} />
            Baixar modelo
          </button>
        </div>
      </section>

      <section className="card">
        <h2>2. Escolha o arquivo</h2>
        <div className="actions">
          <button className="btn btn--primary" onClick={() => fileInputRef.current?.click()} type="button">
            <Upload aria-hidden="true" size={16} />
            Escolher CSV
          </button>
          {fileName && <span className="card__hint">{fileName}</span>}
          <input
            accept=".csv,text/csv"
            aria-label="Arquivo CSV"
            className="sr-only"
            onChange={readFile}
            ref={fileInputRef}
            tabIndex={-1}
            type="file"
          />
        </div>
      </section>

      {result && (
        <section className="card" aria-live="polite">
          <h2>3. Confira</h2>
          <p>
            <strong>{result.products.length}</strong> produto(s) pronto(s) para importar
            {result.errors.length > 0 && (
              <>
                {" "}· <strong className="value--warn">{result.errors.length}</strong> linha(s) ignorada(s)
              </>
            )}
            .
          </p>

          {result.products.length > 0 && (
            <ul className="item-list">
              {result.products.slice(0, 10).map((product) => (
                <li key={product.id}>
                  <span className="item-list__name">{product.name}</span>
                  <span className="num">{formatCurrency(product.price)}</span>
                </li>
              ))}
              {result.products.length > 10 && (
                <li className="card__hint">e mais {result.products.length - 10}…</li>
              )}
            </ul>
          )}

          {result.errors.length > 0 && (
            <div className="notice notice--warn">
              <ul className="item-list">
                {result.errors.map((error) => (
                  <li key={error.line}>
                    Linha {error.line}: {error.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="actions">
            <button
              className="btn btn--primary"
              disabled={result.products.length === 0}
              onClick={confirmImport}
              type="button"
            >
              Adicionar {result.products.length} produto(s)
            </button>
            <button className="btn" onClick={() => setResult(null)} type="button">
              Cancelar
            </button>
          </div>
        </section>
      )}
    </AppShell>
  );
}
