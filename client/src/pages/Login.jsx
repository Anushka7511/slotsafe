import { useState } from 'react';
import { api } from '../api';

export default function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = Object.fromEntries(new FormData(event.target));
      onLogin(await api(`/auth/${isNew ? 'register' : 'login'}`, { method: 'POST', body }));
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <h1>SlotSafe</h1>
      <p>Book shared rooms and equipment. One slot, one booking.</p>
      <form onSubmit={submit}>
        {isNew && <label>Name<input name="name" required maxLength={60} /></label>}
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" required minLength={isNew ? 8 : 1} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Create account' : 'Log in'}</button>
      </form>
      <button className="ghost" onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create an account'}
      </button>
    </main>
  );
}
