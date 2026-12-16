import { useState } from 'react';
import { api } from '../api';
import { useLoad } from '../useLoad';

export default function Resources() {
  const { data, error, reload } = useLoad('/resources');
  const [failure, setFailure] = useState('');

  async function save(path, method, body) {
    setFailure('');
    try {
      await api(path, { method, body });
      reload();
      return true;
    } catch (e) {
      setFailure(e.message);
      return false;
    }
  }

  async function add(event) {
    event.preventDefault();
    const form = event.target;
    if (await save('/resources', 'POST', Object.fromEntries(new FormData(form)))) form.reset();
  }

  function rename(r) {
    const name = window.prompt('New name', r.name);
    if (name?.trim()) save(`/resources/${r._id}`, 'PATCH', { name });
  }

  return (
    <>
      <h1>Resources</h1>
      <form className="filters" onSubmit={add}>
        <label>Name<input name="name" required maxLength={60} /></label>
        <label>Location<input name="location" required maxLength={60} /></label>
        <button>Add resource</button>
      </form>
      {(error || failure) && <p className="error" role="alert">{error || failure}</p>}
      {!data && !error && <p>Loading resources…</p>}
      <ul className="rows">
        {data?.map((r) => (
          <li key={r._id}>
            <div><b>{r.name}</b><span>{r.location}{!r.isActive && ', inactive'}</span></div>
            <div className="actions">
              <button className="ghost" onClick={() => rename(r)}>Rename</button>
              <button className="ghost" onClick={() => save(`/resources/${r._id}`, 'PATCH', { isActive: !r.isActive })}>
                {r.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
