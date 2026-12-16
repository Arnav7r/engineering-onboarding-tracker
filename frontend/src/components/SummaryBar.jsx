export default function SummaryBar({ engineers }) {
  const total = engineers.length;
  const avg = total
    ? Math.round(engineers.reduce((s, e) => s + (e.completionPercentage || 0), 0) / total)
    : 0;
  const done = engineers.filter((e) => e.completionPercentage === 100).length;

  return (
    <section className="summary" aria-label="Cohort summary">
      <div className="stat">
        <span className="stat-value">{total}</span>
        <span className="stat-label">Onboarding engineers</span>
      </div>
      <div className="stat">
        <span className="stat-value">{avg}%</span>
        <span className="stat-label">Average completion</span>
      </div>
      <div className="stat">
        <span className="stat-value">{done}</span>
        <span className="stat-label">At 100%</span>
      </div>
    </section>
  );
}
