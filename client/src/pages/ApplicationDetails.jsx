import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Pencil,
  Trash2,
} from 'lucide-react';
import { applicationApi, getErrorMessage } from '../services/api';
import {
  APPLICATION_STATUSES,
  formatDate,
  formatDateTime,
} from '../utils/formatters';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [application, setApplication] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('Applied');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchApplication = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await applicationApi.getById(id);
      setApplication(response.data);
      setSelectedStatus(response.data.status);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load application details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  const handleStatusUpdate = async (event) => {
    event.preventDefault();
    if (!application || selectedStatus === application.status) return;

    setIsUpdatingStatus(true);
    setError('');
    setNotice('');

    try {
      const response = await applicationApi.update(id, { status: selectedStatus });
      setApplication(response.data);
      setSelectedStatus(response.data.status);
      setNotice(`Application status updated to "${response.data.status}".`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update application status.'));
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setError('');
    try {
      await applicationApi.remove(id);
      navigate('/applications', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete application.'));
      setShowDeleteDialog(false);
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="loading-state" role="status">
          <div className="spinner" aria-hidden="true" />
          <span>Loading application details...</span>
        </div>
      </div>
    );
  }

  if (error && !application) {
    return (
      <div>
        <div className="page-header">
          <div>
            <Link
              to="/applications"
              className="btn btn-ghost btn-sm"
              style={{ marginBlockEnd: '0.5rem', paddingInlineStart: 0 }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Applications</span>
            </Link>
            <h1 className="page-title">Application Not Found</h1>
          </div>
        </div>

        <div className="alert alert-error" role="alert">
          <div className="alert-content">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
          <Link to="/applications" className="btn btn-secondary btn-sm">
            View All Applications
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Link
            to="/applications"
            className="btn btn-ghost btn-sm"
            style={{ marginBlockEnd: '0.5rem', paddingInlineStart: 0 }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Applications</span>
          </Link>
          <h1 className="page-title">{application.jobRole}</h1>
          <p className="page-subtitle">
            {application.companyName} &middot; {application.jobLocation}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
          <Link to={`/applications/${id}/edit`} className="btn btn-secondary">
            <Pencil size={16} aria-hidden="true" />
            <span>Edit Details</span>
          </Link>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setShowDeleteDialog(true)}
          >
            <Trash2 size={16} aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="alert alert-success" role="status">
          <div className="alert-content">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          <div className="alert-content">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
        </div>
      )}

      <div className="details-layout">
        <section className="card" aria-labelledby="app-overview-heading">
          <div className="card-header">
            <h2 id="app-overview-heading" className="card-title">
              Application Overview
            </h2>
            <StatusBadge status={application.status} />
          </div>

          <div className="card-body">
            <div className="details-meta-grid">
              <div>
                <div className="meta-item-label">Company</div>
                <div className="meta-item-value">{application.companyName}</div>
              </div>
              <div>
                <div className="meta-item-label">Location</div>
                <div className="meta-item-value">{application.jobLocation}</div>
              </div>
              <div>
                <div className="meta-item-label">Job Type</div>
                <div className="meta-item-value">{application.jobType}</div>
              </div>
              <div>
                <div className="meta-item-label">Applied Date</div>
                <div className="meta-item-value">
                  {formatDate(application.applicationDate)}
                </div>
              </div>
            </div>

            <div style={{ marginBlockEnd: '1.25rem' }}>
              <h3 className="section-heading">Job Posting Link</h3>
              {application.jobPostingUrl ? (
                <a
                  href={application.jobPostingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <span>Open Job Posting</span>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              ) : (
                <p className="stat-meta">No job posting URL provided.</p>
              )}
            </div>

            <div>
              <h3 className="section-heading">Job Description</h3>
              <p className="prose-block">
                {application.jobDescription || 'No job description saved for this role.'}
              </p>
            </div>

            <div>
              <h3 className="section-heading">Personal Notes</h3>
              <p className="prose-block" style={{ marginBlockEnd: 0 }}>
                {application.notes || 'No interview or follow-up notes added yet.'}
              </p>
            </div>
          </div>
        </section>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <section className="card" aria-labelledby="update-status-heading">
            <div className="card-header">
              <h2 id="update-status-heading" className="card-title">
                Update Status
              </h2>
            </div>
            <div className="card-body">
              <form onSubmit={handleStatusUpdate}>
                <div className="field" style={{ marginBlockEnd: '1rem' }}>
                  <label htmlFor="quick-status" className="field-label">
                    Current Stage
                  </label>
                  <select
                    id="quick-status"
                    name="status"
                    className="select"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  >
                    {APPLICATION_STATUSES.map((statusOption) => (
                      <option key={statusOption} value={statusOption}>
                        {statusOption}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ inlineSize: '100%' }}
                  disabled={isUpdatingStatus || selectedStatus === application.status}
                >
                  {isUpdatingStatus ? 'Updating...' : 'Save Status'}
                </button>
              </form>
            </div>
          </section>

          <section className="card" aria-labelledby="record-history-heading">
            <div className="card-header">
              <h2 id="record-history-heading" className="card-title">
                Record Timestamps
              </h2>
            </div>
            <div className="card-body" style={{ display: 'grid', gap: '0.875rem' }}>
              <div>
                <div className="meta-item-label">Created On</div>
                <div className="meta-item-value">
                  {formatDateTime(application.createdAt)}
                </div>
              </div>
              <div>
                <div className="meta-item-label">Last Updated</div>
                <div className="meta-item-value">
                  {formatDateTime(application.updatedAt)}
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete application?"
        message={`Are you sure you want to permanently remove "${application.jobRole}" at ${application.companyName}? This action cannot be undone.`}
        confirmLabel="Delete Application"
        isBusy={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}
