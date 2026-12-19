import { STATUSES, formatDate } from '../constants.js';

export default function ApplicationList({ applications, onEdit, onDelete, onStatusChange }) {
  if (applications.length === 0) return <p>No applications found.</p>;

  return applications.map((item) => (
    <article key={item._id}>
      <h3>{item.company}</h3>
      <p>{item.role}</p>
      {item.deadline && <p>Deadline: {formatDate(item.deadline)}</p>}
      {item.link && <p><a href={item.link} target="_blank" rel="noreferrer">Job link</a></p>}
      {item.notes && <p>{item.notes}</p>}
      <details>
        <summary>History</summary>
        <ul>
          {item.history.map((h) => (
            <li key={h.changedAt}>{h.status} on {formatDate(h.changedAt)}</li>
          ))}
        </ul>
      </details>
      <select aria-label="Change status" value={item.status} onChange={(e) => onStatusChange(item._id, e.target.value)}>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <button onClick={() => onEdit(item)}>Edit</button>
      <button onClick={() => onDelete(item)}>Delete</button>
    </article>
  ));
}
