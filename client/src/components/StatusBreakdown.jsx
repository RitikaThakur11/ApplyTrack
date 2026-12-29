const STATUS_META = [
  { key: 'Applied', color: '#2563eb', segmentClass: 'breakdown-segment--applied' },
  { key: 'Interview', color: '#d97706', segmentClass: 'breakdown-segment--interview' },
  { key: 'Selected', color: '#059669', segmentClass: 'breakdown-segment--selected' },
  { key: 'Rejected', color: '#dc2626', segmentClass: 'breakdown-segment--rejected' },
];

export default function StatusBreakdown({ stats }) {
  const total = stats?.total || 0;
  const counts = stats?.byStatus || {
    Applied: 0,
    Interview: 0,
    Selected: 0,
    Rejected: 0,
  };

  const interviewRate =
    total > 0 ? Math.round(((counts.Interview + counts.Selected) / total) * 100) : 0;
  const selectionRate = total > 0 ? Math.round((counts.Selected / total) * 100) : 0;
  const activeCount = counts.Applied + counts.Interview;

  return (
    <section className="card" aria-labelledby="breakdown-heading">
      <div className="card-header">
        <h2 id="breakdown-heading" className="card-title">
          Application Status Breakdown
        </h2>
        <span className="stat-meta">{total} total tracked</span>
      </div>

      <div className="card-body">
        {total > 0 ? (
          <div
            className="breakdown-bar"
            role="img"
            aria-label={`Status distribution across ${total} applications`}
          >
            {STATUS_META.map(({ key, segmentClass }) => {
              const count = counts[key] || 0;
              if (count === 0) return null;
              const pct = (count / total) * 100;
              return (
                <div
                  key={key}
                  className={`breakdown-segment ${segmentClass}`}
                  style={{ width: `${pct}%` }}
                  title={`${key}: ${count} (${Math.round(pct)}%)`}
                />
              );
            })}
          </div>
        ) : (
          <p className="stat-meta" style={{ marginBlockEnd: '1rem' }}>
            Add applications to see your visual pipeline breakdown.
          </p>
        )}

        <ul className="breakdown-list">
          {STATUS_META.map(({ key, color }) => {
            const count = counts[key] || 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;

            return (
              <li key={key} className="breakdown-item">
                <div className="breakdown-row">
                  <span className="breakdown-label">
                    <span
                      className="breakdown-dot"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                    {key}
                  </span>
                  <span className="breakdown-count">
                    {count} ({pct}%)
                  </span>
                </div>
                <div className="breakdown-track" aria-hidden="true">
                  <div
                    className="breakdown-fill"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
              </li>
            );
          })}
        </ul>

        <div className="insights-grid">
          <div className="insight-box">
            <div className="insight-value">{activeCount}</div>
            <div className="insight-label">Active Pipeline</div>
          </div>
          <div className="insight-box">
            <div className="insight-value">{interviewRate}%</div>
            <div className="insight-label">Interview Reach</div>
          </div>
          <div className="insight-box">
            <div className="insight-value">{selectionRate}%</div>
            <div className="insight-label">Selection Rate</div>
          </div>
        </div>
      </div>
    </section>
  );
}
