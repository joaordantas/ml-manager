import { BarChart3, Box, Columns3, Home, Megaphone, SlidersHorizontal } from "lucide-react";
import { NavLink } from "react-router-dom";

// Só entram no menu páginas que existem de verdade.
// `end` no "/" faz o Início só ficar ativo na raiz exata.
const navItems = [
  { Icon: Home, label: "Início", to: "/", end: true },
  { Icon: Box, label: "Produtos", to: "/produtos" },
  { Icon: Columns3, label: "Comparar", to: "/comparar" },
  { Icon: Megaphone, label: "Afiliados", to: "/afiliados" },
  { Icon: SlidersHorizontal, label: "Premissas", to: "/premissas" },
];

export default function AppShell({ children }) {
  return (
    <div className="shell">
      {/* Primeiro item focável: pula o menu e vai direto ao conteúdo. */}
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="sidebar">
        <div className="brand">
          <BarChart3 aria-hidden="true" size={20} />
          <span>ML Manager</span>
        </div>

        {/* NavLink sabe se está na página atual: aplica a classe "active"
            e aria-current="page" sozinho. */}
        <nav aria-label="Principal" className="nav">
          {navItems.map(({ Icon, label, to, end }) => (
            <NavLink end={end} key={to} to={to}>
              <Icon aria-hidden="true" size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="main" id="conteudo" tabIndex={-1}>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
