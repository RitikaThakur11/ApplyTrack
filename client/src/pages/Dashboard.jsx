import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  FileCheck2,
  Plus,
  RefreshCw,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { applicationApi, getErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBreakdown from '../components/StatusBreakdown';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/formatters';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await applicationApi.getStats();
      setStats(response.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const counts = stats?.byStatus || {
    Applied: 0,
    Interview: 0,
    Selected: 0,
    Rejected: 0,
  };
  const recentApplications = stats?.recentApplications || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Placement Overview</h1>
          <p className="page-subtitle">
            Monitor your job applications, interview pipeline, and offer outcomes in real time.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchDashboard}
            disabled={loading}
          >
            <RefreshCw size={16} aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <Link to="/applications/new" className="btn btn-primary">
            <Plus size={16} aria-hidden="true" />
            <span>Add Application</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <div className="alert-content">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchDashboard}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="card">
          <div className="loading-state" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Loading placement dashboard...</span>
          </div>
        </div>
      ) : (
        <>
          <section className="stats-grid" aria-label="Application summary metrics">
            <StatCard
              label="Total Applications"
              value={stats?.total ?? 0}
              meta={`${stats?.recentCount ?? 0} added in last 30 days`}
              icon={Briefcase}
              tone="navy"
            />
            <StatCard
              label="Applied"
              value={counts.Applied}
              meta="Awaiting recruiter response"
              icon={FileCheck2}
              tone="blue"
            />
            <StatCard
              label="Interviews"
              value={counts.Interview}
              meta="Active interview rounds"
              icon={CalendarClock}
              tone="amber"
            />
            <StatCard
              label="Selected"
              value={counts.Selected}
              meta="Offers received"
              icon={CheckCircle2}
              tone="green"
            />
            <StatCard
              label="Rejected"
              value={counts.Rejected}
              meta="Closed applications"
              icon={XCircle}
              tone="red"
            />
          </section>

          <div className="dashboard-grid">
            <StatusBreakdown stats={stats} />

            <section className="card" aria-labelledby="recent-apps-heading">
              <div className="card-header">
                <h2 id="recent-apps-heading" className="card-title">
                  Recently Added Applications
                </h2>
                <Link to="/applications" className="btn btn-ghost btn-sm">
                  View all
                </Link>
              </div>

              {recentApplications.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon" aria-hidden="true">
                    <Briefcase size={24} />
                  </div>
                  <h3 className="empty-title">No applications tracked yet</h3>
                  <p className="empty-desc">
                    Start building your placement pipeline by logging your first job or internship application.
                  </p>
                  <Link to="/applications/new" className="btn btn-primary">
                    <Plus size={16} aria-hidden="true" />
                    <span>Add First Application</span>
                  </Link>
                </div>
              ) : (
                <ul className="recent-list">
                  {recentApplications.map((app) => (
                    <li key={app._id} className="recent-item">
                      <div className="recent-main">
                        <Link to={`/applications/${app._id}`} className="recent-role">
                          {app.jobRole} — {app.companyName}
                        </Link>
                        <div className="recent-meta">
                          {app.jobLocation} &middot; {app.jobType}
                        </div>
                      </div>
                      <div className="recent-right">
                        <StatusBadge status={app.status} />
                        <span className="recent-date">
                          Applied {formatDate(app.applicationDate)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
