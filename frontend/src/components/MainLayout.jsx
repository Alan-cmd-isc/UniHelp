import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Ticket,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../utils/labels';

function navItemsFor(role) {
  const items = [
    { to: '/dashboard', label: 'Panel', icon: LayoutDashboard },
    { to: '/incidences', label: 'Incidencias', icon: Ticket },
    { to: '/incidences/new', label: 'Reportar incidencia', icon: PlusCircle },
  ];

  if (['SOPORTE', 'COORDINADOR', 'ADMINISTRADOR'].includes(role)) {
    items.push({ to: '/assignments', label: 'Mi bandeja', icon: Inbox });
  }

  return items;
}

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const items = navItemsFor(user?.role);
  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="layout">
      <aside className={`sidebar ${menuOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <div className="brand-mark">U</div>
          <div>
            <strong>UniHelp</strong>
            <span>Soporte institucional</span>
          </div>
          <button
            type="button"
            className="icon-button sidebar__close"
            onClick={() => setMenuOpen(false)}
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar__nav">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/incidences'}
              className={({ isActive }) => `nav-item ${isActive ? 'nav-item--active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="user-chip">
            <div className="avatar">{initials}</div>
            <div className="user-chip__info">
              <strong>{user?.name}</strong>
              <span>{ROLE_LABELS[user?.role] || user?.role}</span>
            </div>
          </div>
          <button type="button" className="btn btn--ghost btn--full" onClick={handleLogout}>
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {menuOpen && <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} />}

      <div className="layout__content">
        <header className="topbar">
          <button
            type="button"
            className="icon-button topbar__menu"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menú"
          >
            <Menu size={22} />
          </button>
          <div className="topbar__titles">
            <strong>UniHelp</strong>
            <span>Sistema Centralizado de Reportes e Incidencias</span>
          </div>
          <div className="topbar__user">
            <span className="badge badge--role">{ROLE_LABELS[user?.role] || user?.role}</span>
            <div className="avatar avatar--sm">{initials}</div>
          </div>
        </header>

        <main className="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
