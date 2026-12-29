import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, FileSpreadsheet, Plus, Search } from 'lucide-react';
import { applicationApi, getErrorMessage } from '../services/api';
import { APPLICATION_STATUSES } from '../utils/formatters';
import ApplicationTable from '../components/ApplicationTable';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('desc');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        sort: sortOrder,
      };
      if (debouncedSearch) {
        params.search = debouncedSearch;
      }
      if (statusFilter !== 'All') {
        params.status = statusFilter;
      }

      const response = await applicationApi.getAll(params);
      setApplications(response.data || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch applications.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, sortOrder]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError('');
    setFeedback('');

    try {
      await applicationApi.remove(deleteTarget._id);
      setApplications((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setFeedback(
        `Deleted application for ${deleteTarget.jobRole} at ${deleteTarget.companyName}.`
      );
      setDeleteTarget(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete the application.'));
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setSortOrder('desc');
  };

  const hasActiveFilters =
    Boolean(searchInput.trim()) || statusFilter !== 'All' || sortOrder !== 'desc';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Job Applications</h1>
          <p className="page-subtitle">
            Search, filter, sort, and manage every role you have applied to.
          </p>
        </div>

        <Link to="/applications/new" className="btn btn-primary">
          <Plus size={16} aria-hidden="true" />
          <span>Add Application</span>
        </Link>
      </div>

      {feedback && (
        <div className="alert alert-success" role="status">
          <div className="alert-content">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setFeedback('')}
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
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchApplications}>
            Retry
          </button>
        </div>
      )}

      <div className="card">
        <search>
          <form
            className="toolbar"
            onSubmit={(e) => e.preventDefault()}
            aria-label="Filter job applications"
          >
            <div className="field toolbar-search">
              <label htmlFor="search-applications" className="field-label">
                Search company or role
              </label>
              <div className="input-with-icon">
                <Search size={16} className="input-icon" aria-hidden="true" />
                <input
                  id="search-applications"
                  name="search"
                  type="search"
                  className="input"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by company or job role..."
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="filter-status" className="field-label">
                Status
              </label>
              <select
                id="filter-status"
                name="status"
                className="select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                {APPLICATION_STATUSES.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {statusOption}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="sort-date" className="field-label">
                Sort by Date
              </label>
              <select
                id="sort-date"
                name="sort"
                className="select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
            </div>

            <div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleResetFilters}
                disabled={!hasActiveFilters}
              >
                Reset
              </button>
            </div>
          </form>
        </search>

        {loading ? (
          <div className="loading-state" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Loading applications...</span>
          </div>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">
              <FileSpreadsheet size={24} />
            </div>
            <h2 className="empty-title">
              {hasActiveFilters ? 'No matching applications' : 'No job applications yet'}
            </h2>
            <p className="empty-desc">
              {hasActiveFilters
                ? 'Try adjusting your search keywords or status filter to see more results.'
                : 'Add your first job application to start tracking interviews and placement progress.'}
            </p>
            {hasActiveFilters ? (
              <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                Clear Filters
              </button>
            ) : (
              <Link to="/applications/new" className="btn btn-primary">
                <Plus size={16} aria-hidden="true" />
                <span>Add Application</span>
              </Link>
            )}
          </div>
        ) : (
          <ApplicationTable
            applications={applications}
            onRequestDelete={(app) => setDeleteTarget(app)}
          />
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete application?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.jobRole}" at ${deleteTarget.companyName}? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Application"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
