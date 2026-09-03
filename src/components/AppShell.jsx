import {
  BarChart3,
  Bell,
  Box,
  Check,
  ChevronDown,
  Menu,
  PackageCheck,
  RefreshCw,
  Settings,
} from "lucide-react";
import "../pages/Dashboard.css";

const navItems = [
  [BarChart3, "Dashboard", "dashboard"],
  [Box, "Produtos", "products"],
  [PackageCheck, "Simulador", "simulator"],
  [Settings, "Configurações", "settings"],
];

export default function AppShell({ activePage, children, onNavigate }) {
  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand__logo">🤝</div>
          <div>
            <strong>ML Manager</strong>
            <span>Análise de Lucros</span>
          </div>
        </div>

        <nav className="sidebar__nav">
          {navItems.map(([Icon, label, page, badge]) => (
            <button
              className={activePage === page ? "active" : ""}
              key={label}
              onClick={() => onNavigate(page)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {badge && <em>{badge}</em>}
            </button>
          ))}
        </nav>

        <div className="ml-sync-card">
          <div className="ml-sync-card__title">
            <div className="brand__logo">🤝</div>
            <div>
              <strong>Mercado Livre</strong>
              <span>CONECTADO <Check size={12} /></span>
            </div>
          </div>
          <p>Última sincronização:</p>
          <strong>01/06/2026 20:30</strong>
          <button>
            <RefreshCw size={17} />
            Sincronizar agora
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <button className="menu-button" aria-label="Abrir menu">
            <Menu size={24} />
          </button>

          <div className="topbar__right">
            <div className="sync-status">
              <p>
                <span />
                Mercado Livre conectado
                <Check size={14} />
              </p>
              <small>Última sincronização: 01/06/2026 20:30</small>
            </div>

            <button className="notification-button" aria-label="Notificações">
              <Bell size={21} />
              <b>3</b>
            </button>

            <div className="profile">
              <div>JD</div>
              <p>
                João da Silva
                <span>Plano Pro</span>
              </p>
              <ChevronDown size={17} />
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
