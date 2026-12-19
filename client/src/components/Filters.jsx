import { STATUSES } from '../constants.js';

export default function Filters({ filters, onChange }) {
  return (
    <div className="filters">
      <input
        aria-label="Search"
        placeholder="Search company or role"
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
      />
      <select
        aria-label="Filter by status"
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
      >
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
    </div>
  );
}
