import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import { applicationApi, getErrorMessage } from '../services/api';

export default function AddApplication() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async (payload) => {
    setIsSubmitting(true);
    setError('');
    try {
      const response = await applicationApi.create(payload);
      const created = response.data;
      navigate(`/applications/${created._id}`, {
        state: { notice: 'Job application added successfully.' },
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save job application.'));
      setIsSubmitting(false);
    }
  };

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
          <h1 className="page-title">Add New Application</h1>
          <p className="page-subtitle">
            Record a new internship or job opportunity to track in your placement pipeline.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <div className="alert-content">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Application Information</h2>
        </div>
        <div className="card-body">
          <ApplicationForm
            onSubmit={handleCreate}
            isSubmitting={isSubmitting}
            submitLabel="Create Application"
            cancelTo="/applications"
          />
        </div>
      </div>
    </div>
  );
}
