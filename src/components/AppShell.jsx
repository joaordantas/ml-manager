import { BarChart3, Box, PackageCheck } from "lucide-react";
import "../pages/Dashboard.css";

// Só entram no menu páginas que existem de verdade.
// "Configurações" volta na Fase 3, junto com a página de Premissas.
const navItems = [
  [BarChart3, "Dashboard", "dashboard"],
  [Box, "Produtos", "products"],
  [PackageCheck, "Simulador", "simulator"],
];

export default function AppShell({ activePage, children, onNavigate }) {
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

        <nav className="sidebar__nav">
          {navItems.map(([Icon, label, page]) => (
            <button
              aria-current={activePage === page ? "page" : undefined}
              className={activePage === page ? "active" : ""}
              key={page}
              onClick={() => onNavigate(page)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="dashboard-main">{children}</main>
    </div>
  );
}
