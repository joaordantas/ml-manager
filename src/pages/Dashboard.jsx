import { ArrowRight, Info } from "lucide-react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";

// Os números fixos e falsos do painel antigo foram removidos.
// O painel com dados reais dos seus produtos é a Fase 5.
export default function Dashboard({ products }) {
  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Início</h1>
          <p>Saiba se um produto dá lucro antes de gastar dinheiro.</p>
        </div>
      </header>

      <p className="notice" role="note">
        <Info aria-hidden="true" size={18} />
        <span>
          O painel com os números dos seus produtos ainda está em construção. Por enquanto,
          use a lista de produtos para analisar cada um.
        </span>
      </p>

      <section className="card">
        <h2>Comece por aqui</h2>
        <p className="card__hint">
          Você tem {products.length} produto(s) cadastrado(s). Abra um deles para ver lucro,
          margem e o preço mínimo para a margem que você quer.
        </p>
        <div className="actions">
          <Link className="btn btn--primary" to="/produtos">
            Ver produtos
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
          <Link className="btn" to="/produtos/novo">
            Cadastrar produto
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
