import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from './api.js';
import SummaryBar from './components/SummaryBar.jsx';
import Filters from './components/Filters.jsx';
import EngineerCard from './components/EngineerCard.jsx';
import ChecklistDrawer from './components/ChecklistDrawer.jsx';
import AddEngineerModal from './components/AddEngineerModal.jsx';
import { Loading, ErrorState, EmptyState } from './components/States.jsx';

const DEFAULT_FILTERS = { role: 'all', status: 'all', search: '' };

export default function App() {
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [selectedId, setSelectedId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setEngineers(await api.listEngineers());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return engineers.filter((e) => {
      if (filters.role !== 'all' && e.role !== filters.role) return false;
      if (q && !e.fullName.toLowerCase().includes(q)) return false;
      if (filters.status !== 'all') {
        const done = e.tasks.length > 0 && e.tasks.every((t) => t.isCompleted);
        if (filters.status === 'completed' ? !done : done) return false;
      }
      return true;
    });
  }, [engineers, filters]);

  const replaceEngineer = (updated) =>
    setEngineers((list) => list.map((e) => (e._id === updated._id ? updated : e)));

  const handleCreated = (created) => {
    setEngineers((list) => [created, ...list]);
    setShowAdd(false);
  };

  const handleDeleted = (id) => {
    setEngineers((list) => list.filter((e) => e._id !== id));
    setSelectedId(null);
  };

  const selected = engineers.find((e) => e._id === selectedId) || null;
  const isFiltered = filters.role !== 'all' || filters.status !== 'all' || filters.search.trim() !== '';

  return (
    <div className="app">
      <header className="app-header">
        <h1>Engineering Onboarding Tracker</h1>
        <button type="button" className="primary" onClick={() => setShowAdd(true)}>
          + Add engineer
        </button>
      </header>

      {!loading && !error && <SummaryBar engineers={engineers} />}
      <Filters filters={filters} onChange={setFilters} />

      <main>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : visible.length === 0 ? (
          <EmptyState filtered={isFiltered && engineers.length > 0} onAdd={() => setShowAdd(true)} />
        ) : (
          <div className="grid">
            {visible.map((e) => (
              <EngineerCard key={e._id} engineer={e} onOpen={setSelectedId} />
            ))}
          </div>
        )}
      </main>

      {selected && (
        <ChecklistDrawer
          engineer={selected}
          onClose={() => setSelectedId(null)}
          onUpdated={replaceEngineer}
          onDeleted={handleDeleted}
        />
      )}
      {showAdd && <AddEngineerModal onClose={() => setShowAdd(false)} onCreated={handleCreated} />}
    </div>
  );
}
