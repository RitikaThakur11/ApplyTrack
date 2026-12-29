import { useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import AddApplication from './pages/AddApplication';
import EditApplication from './pages/EditApplication';
import ApplicationDetails from './pages/ApplicationDetails';

function getPageHeaderInfo(pathname) {
  if (pathname === '/') {
    return {
      title: 'Dashboard',
      subtitle: 'Your placement progress at a glance',
      docTitle: 'Dashboard | ApplyTrack',
    };
  }
  if (pathname === '/applications') {
    return {
      title: 'Applications',
      subtitle: 'Search, filter, and manage all job applications',
      docTitle: 'Applications | ApplyTrack',
    };
  }
  if (pathname === '/applications/new') {
    return {
      title: 'Add Application',
      subtitle: 'Log a new internship or full-time application',
      docTitle: 'Add Application | ApplyTrack',
    };
  }
  if (pathname.endsWith('/edit')) {
    return {
      title: 'Edit Application',
      subtitle: 'Update role information and interview notes',
      docTitle: 'Edit Application | ApplyTrack',
    };
  }
  if (pathname.startsWith('/applications/')) {
    return {
      title: 'Application Details',
      subtitle: 'Review details, update stage, and inspect timeline',
      docTitle: 'Application Details | ApplyTrack',
    };
  }
  return {
    title: 'ApplyTrack',
    subtitle: 'Job application management platform',
    docTitle: 'ApplyTrack | Job Application Tracker',
  };
}

function NotFoundPage() {
  return (
    <div className="card">
      <div className="empty-state">
        <h1 className="empty-title">Page not found</h1>
        <p className="empty-desc">
          The page you requested does not exist in ApplyTrack.
        </p>
        <Link to="/" className="btn btn-primary">
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pageInfo = getPageHeaderInfo(location.pathname);

  useEffect(() => {
    document.title = pageInfo.docTitle;
  }, [pageInfo.docTitle]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <div className="app-shell">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="app-main-area">
          <Navbar
            title={pageInfo.title}
            subtitle={pageInfo.subtitle}
            onOpenSidebar={() => setSidebarOpen(true)}
            isSidebarOpen={sidebarOpen}
          />

          <main id="main-content" className="page-content" tabIndex={-1}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/applications" element={<Applications />} />
              <Route path="/applications/new" element={<AddApplication />} />
              <Route path="/applications/:id" element={<ApplicationDetails />} />
              <Route path="/applications/:id/edit" element={<EditApplication />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </>
  );
}
