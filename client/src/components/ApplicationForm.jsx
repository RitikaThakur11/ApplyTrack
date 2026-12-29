import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  isValidHttpUrl,
  toDateInputValue,
} from '../utils/formatters';

function buildInitialValues(initialData) {
  return {
    companyName: initialData?.companyName || '',
    jobRole: initialData?.jobRole || '',
    jobLocation: initialData?.jobLocation || '',
    applicationDate: toDateInputValue(initialData?.applicationDate),
    jobType: initialData?.jobType || 'Full-time',
    status: initialData?.status || 'Applied',
    jobPostingUrl: initialData?.jobPostingUrl || '',
    jobDescription: initialData?.jobDescription || '',
    notes: initialData?.notes || '',
  };
}

function validateField(name, value) {
  const trimmed = typeof value === 'string' ? value.trim() : value;

  switch (name) {
    case 'companyName':
      if (!trimmed) return 'Company name is required.';
      if (trimmed.length < 2) return 'Company name must be at least 2 characters.';
      if (trimmed.length > 100) return 'Company name cannot exceed 100 characters.';
      return '';
    case 'jobRole':
      if (!trimmed) return 'Job role is required.';
      if (trimmed.length < 2) return 'Job role must be at least 2 characters.';
      if (trimmed.length > 120) return 'Job role cannot exceed 120 characters.';
      return '';
    case 'jobLocation':
      if (!trimmed) return 'Job location is required.';
      if (trimmed.length > 100) return 'Job location cannot exceed 100 characters.';
      return '';
    case 'applicationDate':
      if (!trimmed) return 'Application date is required.';
      return '';
    case 'jobType':
      if (!JOB_TYPES.includes(trimmed)) return 'Please select a valid job type.';
      return '';
    case 'status':
      if (!APPLICATION_STATUSES.includes(trimmed)) return 'Please select a valid status.';
      return '';
    case 'jobPostingUrl':
      if (trimmed && !isValidHttpUrl(trimmed)) {
        return 'Enter a valid URL starting with http:// or https://.';
      }
      return '';
    default:
      return '';
  }
}

export default function ApplicationForm({
  initialData = null,
  onSubmit,
  isSubmitting = false,
  submitLabel = 'Save Application',
  cancelTo = '/applications',
}) {
  const [values, setValues] = useState(() => buildInitialValues(initialData));
  const [errors, setErrors] = useState({});
  const formRef = useRef(null);

  useEffect(() => {
    setValues(buildInitialValues(initialData));
    setErrors({});
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      const nextError = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: nextError }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    const fieldError = validateField(name, value);
    if (fieldError || errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: fieldError }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    const fieldsToCheck = [
      'companyName',
      'jobRole',
      'jobLocation',
      'applicationDate',
      'jobType',
      'status',
      'jobPostingUrl',
    ];

    for (const field of fieldsToCheck) {
      const msg = validateField(field, values[field]);
      if (msg) nextErrors[field] = msg;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstInvalidName = fieldsToCheck.find((field) => nextErrors[field]);
      if (firstInvalidName && formRef.current) {
        const invalidEl = formRef.current.elements.namedItem(firstInvalidName);
        if (invalidEl && typeof invalidEl.focus === 'function') {
          invalidEl.focus();
        }
      }
      return;
    }

    const payload = {
      companyName: values.companyName.trim(),
      jobRole: values.jobRole.trim(),
      jobLocation: values.jobLocation.trim(),
      applicationDate: values.applicationDate,
      jobType: values.jobType,
      status: values.status,
      jobPostingUrl: values.jobPostingUrl.trim(),
      jobDescription: values.jobDescription.trim(),
      notes: values.notes.trim(),
    };

    await onSubmit(payload);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="companyName" className="field-label">
            Company Name
            <span className="field-required" aria-hidden="true">*</span>
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            className="input"
            value={values.companyName}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="e.g., Frigga Cloud Labs"
            required
            maxLength={100}
            aria-invalid={Boolean(errors.companyName)}
            aria-describedby={errors.companyName ? 'companyName-error' : undefined}
          />
          {errors.companyName && (
            <span id="companyName-error" className="field-error" role="alert">
              {errors.companyName}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="jobRole" className="field-label">
            Job Role
            <span className="field-required" aria-hidden="true">*</span>
          </label>
          <input
            id="jobRole"
            name="jobRole"
            type="text"
            className="input"
            value={values.jobRole}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="e.g., Full Stack Developer Intern"
            required
            maxLength={120}
            aria-invalid={Boolean(errors.jobRole)}
            aria-describedby={errors.jobRole ? 'jobRole-error' : undefined}
          />
          {errors.jobRole && (
            <span id="jobRole-error" className="field-error" role="alert">
              {errors.jobRole}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="jobLocation" className="field-label">
            Job Location
            <span className="field-required" aria-hidden="true">*</span>
          </label>
          <input
            id="jobLocation"
            name="jobLocation"
            type="text"
            className="input"
            value={values.jobLocation}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="e.g., Bengaluru / Remote"
            required
            maxLength={100}
            aria-invalid={Boolean(errors.jobLocation)}
            aria-describedby={errors.jobLocation ? 'jobLocation-error' : undefined}
          />
          {errors.jobLocation && (
            <span id="jobLocation-error" className="field-error" role="alert">
              {errors.jobLocation}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="applicationDate" className="field-label">
            Application Date
            <span className="field-required" aria-hidden="true">*</span>
          </label>
          <input
            id="applicationDate"
            name="applicationDate"
            type="date"
            className="input"
            value={values.applicationDate}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            aria-invalid={Boolean(errors.applicationDate)}
            aria-describedby={errors.applicationDate ? 'applicationDate-error' : undefined}
          />
          {errors.applicationDate && (
            <span id="applicationDate-error" className="field-error" role="alert">
              {errors.applicationDate}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="jobType" className="field-label">
            Job Type
            <span className="field-required" aria-hidden="true">*</span>
          </label>
          <select
            id="jobType"
            name="jobType"
            className="select"
            value={values.jobType}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            aria-invalid={Boolean(errors.jobType)}
            aria-describedby={errors.jobType ? 'jobType-error' : undefined}
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.jobType && (
            <span id="jobType-error" className="field-error" role="alert">
              {errors.jobType}
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="status" className="field-label">
            Application Status
            <span className="field-required" aria-hidden="true">*</span>
          </label>
          <select
            id="status"
            name="status"
            className="select"
            value={values.status}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            aria-invalid={Boolean(errors.status)}
            aria-describedby={errors.status ? 'status-error' : undefined}
          >
            {APPLICATION_STATUSES.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
          {errors.status && (
            <span id="status-error" className="field-error" role="alert">
              {errors.status}
            </span>
          )}
        </div>

        <div className="field form-span-full">
          <label htmlFor="jobPostingUrl" className="field-label">
            Job Posting URL
          </label>
          <input
            id="jobPostingUrl"
            name="jobPostingUrl"
            type="url"
            className="input"
            value={values.jobPostingUrl}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="https://careers.company.com/jobs/123"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(errors.jobPostingUrl)}
            aria-describedby={
              errors.jobPostingUrl ? 'jobPostingUrl-error' : 'jobPostingUrl-hint'
            }
          />
          <span id="jobPostingUrl-hint" className="field-hint">
            Optional link to the original job posting (include http:// or https://).
          </span>
          {errors.jobPostingUrl && (
            <span id="jobPostingUrl-error" className="field-error" role="alert">
              {errors.jobPostingUrl}
            </span>
          )}
        </div>

        <div className="field form-span-full">
          <label htmlFor="jobDescription" className="field-label">
            Job Description
          </label>
          <textarea
            id="jobDescription"
            name="jobDescription"
            className="textarea"
            value={values.jobDescription}
            onChange={handleChange}
            placeholder="Key skills, role responsibilities, or eligibility requirements..."
            maxLength={3000}
          />
        </div>

        <div className="field form-span-full">
          <label htmlFor="notes" className="field-label">
            Personal Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            className="textarea"
            value={values.notes}
            onChange={handleChange}
            placeholder="Referral contact, interview round dates, or preparation reminders..."
            maxLength={2000}
          />
        </div>
      </div>

      <div className="form-actions">
        <Link to={cancelTo} className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
