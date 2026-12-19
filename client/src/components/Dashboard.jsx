import { STATUSES, formatDate } from '../constants.js';

export default function Dashboard({ stats }) {
  if (!stats) return null;

  return (
    <section>
      <div className="stats">
        <div className="stat"><strong>{stats.total}</strong>Total</div>
        {STATUSES.map((status) => (
          <div className="stat" key={status}>
            <strong>{stats.byStatus[status]}</strong>
            {status}
          </div>
        ))}
      </div>
      <h2>Due in the next 7 days</h2>
      {stats.upcoming.length === 0 ? (
        <p>No upcoming deadlines.</p>
      ) : (
        <ul>
          {stats.upcoming.map((item) => (
            <li key={item._id}>
              {item.company}, {item.role}: <b>{formatDate(item.deadline)}</b>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
