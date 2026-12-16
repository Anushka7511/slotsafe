import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { getSession } from './api';
import Login from './pages/Login';
import Schedule from './pages/Schedule';
import Bookings from './pages/Bookings';
import Resources from './pages/Resources';
import './styles.css';

function App() {
  const [session, setSession] = useState(getSession);
  const save = (next) => {
    if (next) localStorage.setItem('session', JSON.stringify(next));
    else localStorage.removeItem('session');
    setSession(next);
  };
  if (!session) return <Login onLogin={save} />;
  const isAdmin = session.user.role === 'admin';

  return (
    <>
      <header>
        <strong>SlotSafe</strong>
        <nav>
          <NavLink to="/">Schedule</NavLink>
          <NavLink to="/bookings">{isAdmin ? 'All bookings' : 'My bookings'}</NavLink>
          {isAdmin && <NavLink to="/resources">Resources</NavLink>}
        </nav>
        <button className="ghost" onClick={() => save(null)}>Log out {session.user.name}</button>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Schedule />} />
          <Route path="/bookings" element={<Bookings isAdmin={isAdmin} />} />
          {isAdmin && <Route path="/resources" element={<Resources />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>,
);
