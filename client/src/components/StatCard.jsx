export default function StatCard({ label, value, meta, icon: Icon, tone = 'navy' }) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <div className={`stat-icon stat-icon--${tone}`} aria-hidden="true">
            <Icon size={18} />
          </div>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {meta && <div className="stat-meta">{meta}</div>}
    </article>
  );
}
