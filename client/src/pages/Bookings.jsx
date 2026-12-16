import { useState } from 'react';
import { api, formatHour } from '../api';
import { useLoad } from '../useLoad';

const isUpcoming = (b) =>
  b.status === 'active' && new Date(`${b.date}T${formatHour(b.hour)}:00+05:30`) > new Date();

export default function Bookings({ isAdmin }) {
  const { data, error, reload } = useLoad(isAdmin ? '/bookings' : '/bookings/mine');
  const [failure, setFailure] = useState('');

  async function cancel(id) {
    if (!window.confirm('Cancel this booking?')) return;
    setFailure('');
    try {
      await api(`/bookings/${id}/cancel`, { method: 'PATCH' });
    } catch (e) {
      setFailure(e.message);
    }
    reload();
  }

  return (
    <>
      <h1>{isAdmin ? 'All bookings' : 'My bookings'}</h1>
      {(error || failure) && <p className="error" role="alert">{error || failure}</p>}
      {!data && !error && <p>Loading bookings…</p>}
      {data?.length === 0 && <p>No bookings yet. Pick a free slot on the schedule.</p>}
      <ul className="rows">
        {data?.map((b) => (
          <li key={b._id}>
            <div>
              <b>{b.resource?.name ?? 'Removed resource'}</b>
              <span>{b.date}, {formatHour(b.hour)}{isAdmin && `, ${b.user?.name ?? 'Unknown user'}`}</span>
            </div>
            {isUpcoming(b)
              ? <button className="ghost" onClick={() => cancel(b._id)}>Cancel booking</button>
              : <span>{b.status === 'cancelled' ? 'Cancelled' : 'Completed or in progress'}</span>}
          </li>
        ))}
      </ul>
    </>
  );
}
