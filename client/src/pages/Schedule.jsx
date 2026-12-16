import { useState } from 'react';
import { api, formatHour, today } from '../api';
import { useLoad } from '../useLoad';

const LABELS = { free: 'Book', booked: 'Booked', mine: 'Yours', past: 'Past' };

export default function Schedule() {
  const resources = useLoad('/resources');
  const [picked, setPicked] = useState('');
  const [date, setDate] = useState(today);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const list = resources.data?.filter((r) => r.isActive);
  const resourceId = picked || list?.[0]?._id;
  const slots = useLoad(resourceId && date ? `/resources/${resourceId}/slots?date=${date}` : null);

  async function book(hour) {
    if (!window.confirm(`Book ${formatHour(hour)} on ${date}?`)) return;
    setBusy(true);
    try {
      await api('/bookings', { method: 'POST', body: { resourceId, date, hour } });
      setNotice({ type: 'success', text: `Booked ${formatHour(hour)} on ${date}` });
    } catch (e) {
      setNotice({ type: 'error', text: e.message });
    }
    slots.reload();
    setBusy(false);
  }

  if (resources.error) return <p className="error">{resources.error}</p>;
  if (!list) return <p>Loading resources…</p>;
  if (!list.length) return <p>No resources yet. An admin needs to add one.</p>;

  return (
    <>
      <h1>Schedule</h1>
      <div className="filters">
        <label>Resource
          <select value={resourceId} onChange={(e) => { setPicked(e.target.value); setNotice(null); }}>
            {list.map((r) => <option key={r._id} value={r._id}>{r.name} ({r.location})</option>)}
          </select>
        </label>
        <label>Date
          <input type="date" value={date} min={today()} onChange={(e) => { setDate(e.target.value); setNotice(null); }} />
        </label>
      </div>
      {notice && <p className={notice.type} role="status">{notice.text}</p>}
      {slots.error && <p className="error">{slots.error}</p>}
      {!slots.data && !slots.error && <p>Loading slots…</p>}
      <ul className="board">
        {slots.data?.map(({ hour, state }) => (
          <li key={hour}>
            <button className={`slot ${state}`} disabled={busy || state !== 'free'} onClick={() => book(hour)}>
              <b>{formatHour(hour)}</b><span>{LABELS[state]}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
