export const ROLES = ['backend', 'frontend', 'fullstack', 'devops'];

export default function Filters({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search by name…"
        aria-label="Search by name"
        value={filters.search}
        onChange={set('search')}
      />
      <select aria-label="Filter by role" value={filters.role} onChange={set('role')}>
        <option value="all">All roles</option>
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <select aria-label="Filter by status" value={filters.status} onChange={set('status')}>
        <option value="all">All statuses</option>
        <option value="active">Active</option>
        <option value="completed">Completed</option>
      </select>
    </div>
  );
}
