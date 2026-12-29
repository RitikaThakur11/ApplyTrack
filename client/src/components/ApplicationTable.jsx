import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate } from '../utils/formatters';

export default function ApplicationTable({ applications, onRequestDelete }) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby="applications-table-caption"
      className="table-wrapper"
    >
      <table className="data-table">
        <caption id="applications-table-caption" className="sr-only">
          Job applications list showing company, role, location, type, date, status, and actions
        </caption>
        <thead>
          <tr>
            <th scope="col">Company</th>
            <th scope="col">Job Role</th>
            <th scope="col">Location</th>
            <th scope="col">Type</th>
            <th scope="col">Applied Date</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <tr key={app._id}>
              <th scope="row">
                <Link to={`/applications/${app._id}`} className="table-company-link">
                  {app.companyName}
                </Link>
              </th>
              <td data-label="Job Role">{app.jobRole}</td>
              <td data-label="Location">{app.jobLocation}</td>
              <td data-label="Type">
                <span className="type-pill">{app.jobType}</span>
              </td>
              <td data-label="Applied Date" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {formatDate(app.applicationDate)}
              </td>
              <td data-label="Status">
                <StatusBadge status={app.status} />
              </td>
              <td data-label="Actions">
                <div className="table-actions">
                  <Link
                    to={`/applications/${app._id}`}
                    className="btn btn-ghost btn-sm"
                    aria-label={`View ${app.companyName} ${app.jobRole}`}
                  >
                    <Eye size={16} aria-hidden="true" />
                    <span>View</span>
                  </Link>
                  <Link
                    to={`/applications/${app._id}/edit`}
                    className="btn btn-ghost btn-sm"
                    aria-label={`Edit ${app.companyName} ${app.jobRole}`}
                  >
                    <Pencil size={16} aria-hidden="true" />
                    <span>Edit</span>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-ghost btn-ghost-danger btn-sm"
                    onClick={() => onRequestDelete(app)}
                    aria-label={`Delete ${app.companyName} ${app.jobRole}`}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
