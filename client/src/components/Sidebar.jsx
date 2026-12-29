import { NavLink } from 'react-router-dom';
import { Briefcase, LayoutDashboard, PlusCircle, FileSpreadsheet, X } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/applications', label: 'Applications', icon: FileSpreadsheet, end: true },
  { to: '/applications/new', label: 'Add Application', icon: PlusCircle, end: true },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Sidebar">
        <div className="sidebar-header">
          <NavLink to="/" className="brand" onClick={onClose}>
            <div className="brand-mark" aria-hidden="true">
              <Briefcase size={20} />
            </div>
            <div className="brand-text">
              <span className="brand-name">ApplyTrack</span>
              <span className="brand-tagline">Placement Tracker</span>
            </div>
          </NavLink>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          <p className="sidebar-section-label">Workspace</p>
          <ul className="nav-list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-tip">
            <span className="sidebar-tip-title">Placement Tip</span>
            Keep job links and interview notes updated after every round so your follow-ups stay sharp.
          </div>
        </div>
      </aside>
    </>
  );
}
