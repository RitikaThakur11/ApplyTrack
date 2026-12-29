import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import { applicationApi, getErrorMessage } from '../services/api';

export default function EditApplication() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');

  const fetchApplication = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await applicationApi.getById(id);
      setApplication(response.data);
    } catch (err) {
      setLoadError(getErrorMessage(err, 'Unable to load application for editing.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  const handleUpdate = async (payload) => {
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await applicationApi.update(id, payload);
      navigate(`/applications/${id}`, {
        state: { notice: 'Application updated successfully.' },
      });
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Failed to update job application.'));
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <Link
            to={`/applications/${id}`}
            className="btn btn-ghost btn-sm"
            style={{ marginBlockEnd: '0.5rem', paddingInlineStart: 0 }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Details</span>
          </Link>
          <h1 className="page-title">Edit Application</h1>
          <p className="page-subtitle">
            {application
              ? `Updating ${application.jobRole} at ${application.companyName}`
              : 'Modify application details and tracking notes.'}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="card">
          <div className="loading-state" role="status">
            <div className="spinner" aria-hidden="true" />
            <span>Loading application details...</span>
          </div>
        </div>
      ) : loadError ? (
        <div className="alert alert-error" role="alert">
          <div className="alert-content">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{loadError}</span>
          </div>
          <Link to="/applications" className="btn btn-secondary btn-sm">
            Go to Applications
          </Link>
        </div>
      ) : (
        <>
          {submitError && (
            <div className="alert alert-error" role="alert">
              <div className="alert-content">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Update Application Information</h2>
            </div>
            <div className="card-body">
              <ApplicationForm
                initialData={application}
                onSubmit={handleUpdate}
                isSubmitting={isSubmitting}
                submitLabel="Save Changes"
                cancelTo={`/applications/${id}`}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
