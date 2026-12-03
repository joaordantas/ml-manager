import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";

export default function NotFound({ message = "Esta página não existe." }) {
  return (
    <AppShell>
      <section className="page-heading">
        <div>
          <h1>Nada por aqui</h1>
          <p>{message}</p>
        </div>
      </section>
      <p>
        <Link className="ghost-action" to="/produtos">
          Ir para Produtos
        </Link>
      </p>
    </AppShell>
  );
}
