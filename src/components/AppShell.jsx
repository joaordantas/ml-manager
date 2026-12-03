import { BarChart3, Box, PackageCheck, SlidersHorizontal } from "lucide-react";
import { NavLink } from "react-router-dom";
import "../pages/Dashboard.css";

// Só entram no menu páginas que existem de verdade.
// `end` no "/" faz o Dashboard só ficar ativo na raiz exata.
const navItems = [
  { Icon: BarChart3, label: "Dashboard", to: "/", end: true },
  { Icon: Box, label: "Produtos", to: "/produtos" },
  { Icon: PackageCheck, label: "Simulador", to: "/simulador" },
  { Icon: SlidersHorizontal, label: "Premissas", to: "/premissas" },
];

export default function AppShell({ children }) {
  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand__logo">
            <BarChart3 size={20} />
          </div>
          <div>
            <strong>ML Manager</strong>
            <span>Análise de Lucros</span>
          </div>
        </div>

        {/* NavLink é um link que sabe se está na página atual: ele mesmo
            aplica a classe "active" e aria-current="page". */}
        <nav aria-label="Principal" className="sidebar__nav">
          {navItems.map(({ Icon, label, to, end }) => (
            <NavLink end={end} key={to} to={to}>
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="dashboard-main">{children}</main>
    </div>
  );
}
