import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";

export default function NotFound({ message = "Esta página não existe." }) {
  return (
    <AppShell>
      <header className="page-header">
        <div>
          <h1>Nada por aqui</h1>
          <p>{message}</p>
        </div>
      </header>
      <div className="actions">
        <Link className="btn btn--primary" to="/produtos">
          Ir para Produtos
        </Link>
      </div>
    </AppShell>
  );
}
