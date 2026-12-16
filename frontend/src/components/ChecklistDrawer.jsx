import { useState } from 'react';
import * as api from '../api.js';
import { ProgressBar, formatDate } from './EngineerCard.jsx';

const CATEGORIES = ['access', 'setup', 'codebase'];

export default function ChecklistDrawer({ engineer, onClose, onUpdated, onDeleted }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('setup');

  const run = async (fn, after) => {
    setBusy(true);
    setError('');
    try {
      const result = await fn();
      after(result);
      return true;
    } catch (err) {
      setError(err.errors?.[0]?.message || err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const toggle = (taskId) =>
    run(() => api.toggleTask(engineer._id, taskId), onUpdated);

  const removeTask = (taskId) =>
    run(() => api.deleteTask(engineer._id, taskId), onUpdated);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }
    const ok = await run(() => api.addTask(engineer._id, { title: title.trim(), category }), onUpdated);
    if (ok) setTitle('');
  };

  const removeEngineer = () => {
    if (!window.confirm(`Delete ${engineer.fullName}? This cannot be undone.`)) return;
    run(() => api.deleteEngineer(engineer._id), () => onDeleted(engineer._id));
  };

  return (
    <div className="overlay" onClick={onClose}>
      <aside
        className="drawer"
        role="dialog"
        aria-label={`${engineer.fullName} checklist`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <div>
            <h2>{engineer.fullName}</h2>
            <p className="muted">
              {engineer.role} · Mentor: {engineer.mentorName || '—'} · Started {formatDate(engineer.startDate)}
            </p>
          </div>
          <button type="button" className="icon" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>

        <ProgressBar value={engineer.completionPercentage || 0} />
        <span className="progress-label">{engineer.completionPercentage || 0}% complete</span>

        {error && (
          <div className="inline-error" role="alert">
            {error}
          </div>
        )}

        {CATEGORIES.map((cat) => {
          const tasks = engineer.tasks.filter((t) => t.category === cat);
          return (
            <section key={cat} className="task-group">
              <h4>{cat}</h4>
              {tasks.length === 0 ? (
                <p className="muted small">No tasks.</p>
              ) : (
                <ul>
                  {tasks.map((t) => (
                    <li key={t._id} className={t.isCompleted ? 'done' : ''}>
                      <label>
                        <input
                          type="checkbox"
                          checked={t.isCompleted}
                          disabled={busy}
                          onChange={() => toggle(t._id)}
                        />
                        <span>{t.title}</span>
                      </label>
                      <button
                        type="button"
                        className="icon danger"
                        aria-label={`Delete task ${t.title}`}
                        disabled={busy}
                        onClick={() => removeTask(t._id)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}

        <form className="add-task" onSubmit={addTask}>
          <input
            placeholder="Custom task title"
            aria-label="Custom task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <select aria-label="Task category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button type="submit" className="primary" disabled={busy}>
            Add task
          </button>
        </form>

        <button type="button" className="danger-btn" disabled={busy} onClick={removeEngineer}>
          Delete engineer
        </button>
      </aside>
    </div>
  );
}
