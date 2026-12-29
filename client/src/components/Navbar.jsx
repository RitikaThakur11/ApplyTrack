import { Link } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';

export default function Navbar({ title, subtitle, onOpenSidebar, isSidebarOpen }) {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          aria-expanded={isSidebarOpen}
        >
          <Menu size={20} />
        </button>

        <div className="navbar-title-group">
          <p className="navbar-page-title">{title}</p>
          {subtitle && <p className="navbar-page-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="navbar-actions">
        <Link to="/applications/new" className="btn btn-primary btn-sm">
          <Plus size={16} aria-hidden="true" />
          <span>New Application</span>
        </Link>
      </div>
    </header>
  );
}
