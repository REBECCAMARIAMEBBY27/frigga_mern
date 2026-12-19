import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from './api.js';
import Dashboard from './components/Dashboard.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import Filters from './components/Filters.jsx';
import ApplicationList from './components/ApplicationList.jsx';

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [editing, setEditing] = useState(null); // the application being edited, or null
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const latestRequest = useRef(0);

  // Fetches the list and the dashboard numbers together.
  const load = useCallback(async () => {
    const request = ++latestRequest.current;
    try {
      const [list, summary] = await Promise.all([api.getApplications(filters), api.getStats()]);
      if (request !== latestRequest.current) return;
      setApplications(list);
      setStats(summary);
      setError('');
    } catch (err) {
      if (request === latestRequest.current) setError(err.message);
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [filters]);

  // Runs on first render, and again whenever the filters change.
  useEffect(() => {
    load();
  }, [load]);

  async function save(data) {
    if (editing) await api.updateApplication(editing._id, data);
    else await api.createApplication(data);
    setEditing(null);
    await load();
  }

  // Used by the list for quick actions (status change and delete).
  async function run(action) {
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function remove(application) {
    if (!window.confirm(`Delete the ${application.company} application?`)) return;
    if (editing?._id === application._id) setEditing(null);
    run(() => api.deleteApplication(application._id));
  }

  return (
    <main>
      <h1>Internship Tracker</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <Dashboard stats={stats} />
      {/* The key resets the form when we switch between adding and editing. */}
      <ApplicationForm key={editing?._id || 'new'} initial={editing} onSave={save} onCancel={() => setEditing(null)} />
      <Filters filters={filters} onChange={setFilters} />
      {loading ? (
        <p>Loading…</p>
      ) : (
        <ApplicationList
          applications={applications}
          onEdit={(application) => {
            setEditing(application);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onDelete={remove}
          onStatusChange={(id, status) => run(() => api.updateApplication(id, { status }))}
        />
      )}
    </main>
  );
}
