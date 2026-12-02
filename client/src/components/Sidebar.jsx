import React from 'react';
import { NavLink } from 'react-router-dom';
import { LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import './Sidebar.css';

export default function Sidebar({
  navItems,
  brandSubtitle,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${
          mobileOpen ? 'sidebar-mobile-open' : ''
        }`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-section-header">
          {!collapsed && (
            <span className="sidebar-section-label">{brandSubtitle}</span>
          )}
          <button
            type="button"
            className="sidebar-collapse-btn desktop-only-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>

          <button
            type="button"
            className="sidebar-collapse-btn mobile-only-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <ul>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                    }
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={18} strokeWidth={2} className="sidebar-link-icon" />
                    {!collapsed && (
                      <span className="sidebar-link-label">{item.label}</span>
                    )}
                    {!collapsed && item.badge > 0 && (
                      <span className="sidebar-badge">{item.badge}</span>
                    )}
                    {collapsed && item.badge > 0 && (
                      <span
                        className="sidebar-badge-dot"
                        aria-label={`${item.badge} unread`}
                      />
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={onLogout}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={18} strokeWidth={2} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
