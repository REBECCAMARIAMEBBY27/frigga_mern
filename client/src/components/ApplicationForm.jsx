import { useState } from 'react';
import { STATUSES } from '../constants.js';

const EMPTY = { company: '', role: '', status: 'Applied', deadline: '', link: '', notes: '' };

export default function ApplicationForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(() =>
    initial ? { ...initial, deadline: initial.deadline?.slice(0, 10) || '' } : EMPTY
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // One handler for all inputs: each input's "name" matches a field in form.
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault(); // stop the browser reloading the page
    setSaving(true);
    setError('');
    try {
      const { company, role, status, deadline, link, notes } = form;
      await onSave({ company, role, status, deadline: deadline || null, link, notes });
      if (!initial) setForm(EMPTY);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>{initial ? 'Edit application' : 'Add application'}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <label>Company<input name="company" value={form.company} onChange={change} required maxLength={100} /></label>
      <label>Role<input name="role" value={form.role} onChange={change} required maxLength={100} /></label>
      <label>Status
        <select name="status" value={form.status} onChange={change}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>Deadline<input type="date" name="deadline" value={form.deadline} onChange={change} /></label>
      <label>Job link<input type="url" name="link" value={form.link} onChange={change} placeholder="https://" /></label>
      <label>Notes<textarea name="notes" value={form.notes} onChange={change} maxLength={1000} /></label>
      <button disabled={saving}>{saving ? 'Saving…' : initial ? 'Save changes' : 'Add'}</button>
      {initial && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
