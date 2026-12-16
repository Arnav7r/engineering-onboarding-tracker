export function Loading() {
  return (
    <div className="state" role="status">
      <div className="spinner" />
      <p>Loading engineers…</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state error" role="alert">
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ filtered, onAdd }) {
  return (
    <div className="state">
      {filtered ? (
        <p>No engineers match your filters.</p>
      ) : (
        <>
          <p>No engineers are onboarding yet.</p>
          <button type="button" className="primary" onClick={onAdd}>
            Add the first engineer
          </button>
        </>
      )}
    </div>
  );
}
