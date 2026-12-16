export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

export function ProgressBar({ value }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={`progress-fill${value === 100 ? ' done' : ''}`} style={{ width: `${value}%` }} />
    </div>
  );
}

export default function EngineerCard({ engineer, onOpen }) {
  const pct = engineer.completionPercentage || 0;
  return (
    <button type="button" className="card" onClick={() => onOpen(engineer._id)}>
      <div className="card-head">
        <h3>{engineer.fullName}</h3>
        <span className={`badge role-${engineer.role}`}>{engineer.role}</span>
      </div>
      <dl className="card-meta">
        <div>
          <dt>Mentor</dt>
          <dd>{engineer.mentorName || '—'}</dd>
        </div>
        <div>
          <dt>Started</dt>
          <dd>{formatDate(engineer.startDate)}</dd>
        </div>
      </dl>
      <ProgressBar value={pct} />
      <span className="progress-label">{pct}% complete</span>
    </button>
  );
}
