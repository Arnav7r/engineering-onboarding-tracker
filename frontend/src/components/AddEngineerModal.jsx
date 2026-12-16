import { useState } from 'react';
import * as api from '../api.js';
import { ROLES } from './Filters.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const today = () => new Date().toISOString().slice(0, 10);

function validate(v) {
  const errs = {};
  if (!v.fullName.trim()) errs.fullName = 'Full name is required';
  if (!EMAIL_RE.test(v.email.trim())) errs.email = 'A valid email is required';
  if (!ROLES.includes(v.role)) errs.role = 'Select a role';
  if (!v.mentorName.trim()) errs.mentorName = 'Mentor name is required';
  if (!v.startDate || Number.isNaN(new Date(v.startDate).getTime())) errs.startDate = 'A valid start date is required';
  return errs;
}

export default function AddEngineerModal({ onClose, onCreated }) {
  const [values, setValues] = useState({
    fullName: '',
    email: '',
    role: '',
    mentorName: '',
    startDate: today(),
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setFormError('');
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    try {
      const created = await api.createEngineer({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        role: values.role,
        mentorName: values.mentorName.trim(),
        startDate: values.startDate,
      });
      onCreated(created);
    } catch (err) {
      if (err.errors?.length) {
        setErrors(Object.fromEntries(err.errors.map((x) => [x.field, x.message])));
      }
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (key, label, input) => (
    <label className="field">
      <span>{label}</span>
      {input}
      {errors[key] && <em className="field-error">{errors[key]}</em>}
    </label>
  );

  return (
    <div className="overlay center" onClick={onClose}>
      <form className="modal" noValidate onSubmit={submit} onClick={(e) => e.stopPropagation()}>
        <h2>Add engineer</h2>
        {formError && (
          <div className="inline-error" role="alert">
            {formError}
          </div>
        )}
        {field('fullName', 'Full name', <input value={values.fullName} onChange={set('fullName')} />)}
        {field('email', 'Email', <input type="email" value={values.email} onChange={set('email')} />)}
        {field(
          'role',
          'Role',
          <select value={values.role} onChange={set('role')}>
            <option value="">Select role…</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        )}
        {field('mentorName', 'Mentor name', <input value={values.mentorName} onChange={set('mentorName')} />)}
        {field('startDate', 'Start date', <input type="date" value={values.startDate} onChange={set('startDate')} />)}
        <div className="modal-actions">
          <button type="button" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="primary" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create engineer'}
          </button>
        </div>
      </form>
    </div>
  );
}
