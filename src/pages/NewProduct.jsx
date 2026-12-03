import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { ProductCostFields, ProductInfoFields } from "../components/ProductFields";
import { createBlankProduct, normalizeProduct } from "../data/products";
import { pathFor } from "../routes";

// Cadastro em página própria (em vez de janela flutuante): funciona melhor
// no celular, com o teclado e com o botão Voltar do navegador.
export default function NewProduct({ onSaveProduct, settings }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => createBlankProduct(settings));

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!form.name.trim()) return;

    const product = normalizeProduct({ ...form, name: form.name.trim() });
    onSaveProduct(product);
    navigate(pathFor("product-details", product.id));
  }

  return (
    <AppShell>
      <nav aria-label="Caminho" className="breadcrumb">
        <Link to="/produtos">Produtos</Link>
        <ChevronRight aria-hidden="true" size={14} />
        <span>Novo produto</span>
      </nav>

      <header className="page-header">
        <div>
          <h1>Novo produto</h1>
          <p>Preencha o que você já sabe. Dá para ajustar tudo depois na análise.</p>
        </div>
      </header>

      <form className="content" onSubmit={submit}>
        <section className="card">
          <h2>Produto</h2>
          <ProductInfoFields autoFocusName onChange={updateField} value={form} />
        </section>

        <section className="card">
          <h2>Preço e custos</h2>
          <p className="card__hint">
            Comissão e taxa de pagamento vêm das Premissas e ainda não foram conferidas na
            fonte oficial.
          </p>
          <ProductCostFields onChange={updateField} value={form} />
        </section>

        <div className="actions">
          <button className="btn btn--primary" type="submit">
            Salvar e analisar
          </button>
          <Link className="btn" to="/produtos">
            Cancelar
          </Link>
        </div>
      </form>
    </AppShell>
  );
}
