const STATUS_CLASS_MAP = {
  Applied: 'status-badge--applied',
  Interview: 'status-badge--interview',
  Selected: 'status-badge--selected',
  Rejected: 'status-badge--rejected',
};

export default function StatusBadge({ status }) {
  const modifier = STATUS_CLASS_MAP[status] || 'status-badge--applied';
  return <span className={`status-badge ${modifier}`}>{status}</span>;
}
