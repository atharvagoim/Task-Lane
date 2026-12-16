import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { api } from './api.js';
import Auth from './pages/Auth.jsx';
import Tasks from './pages/Tasks.jsx';
import Profile from './pages/Profile.jsx';
import Calendar from './pages/Calendar.jsx';
import Icon from './components/Icon.jsx';
import Sidebar from './components/Sidebar.jsx';
import '@fontsource-variable/figtree';
import './styles.css';

function App() {
  const [user, setUser] = useState(undefined);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    api('/auth/me').then((d) => setUser(d.user)).catch(() => setUser(null));
    const signedOut = () => setUser(null);
    window.addEventListener('signed-out', signedOut);
    return () => window.removeEventListener('signed-out', signedOut);
  }, []);

  if (user === undefined) return <p className="loading">Loading…</p>;
  if (!user) return <Auth onSignIn={setUser} />;

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
    navigate('/'); // so the next sign-in starts on the tasks
  };

  const newTask = () => navigate('/', { state: { create: true } });

  return (
    <>
      <Sidebar user={user} onNewTask={newTask} onLogout={logout} />
      {/* The profile page has its own Back button instead. */}
      {pathname !== '/profile' && <nav className="dock" aria-label="Main">
        <NavLink to="/" end aria-label="Tasks" title="Tasks"><Icon name="home" size={24} /></NavLink>
        <button className="add" aria-label="New task" title="New task" onClick={newTask}><Icon name="plus" size={30} /></button>
        <NavLink to="/calendar" aria-label="Calendar" title="Calendar"><Icon name="calendar" size={24} /></NavLink>
      </nav>}
      <Routes>
        {/* The key resets all task state when a different user signs in. */}
        <Route path="/" element={<Tasks key={user.id} user={user} />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/profile" element={<Profile user={user} onChange={setUser} onLogout={logout} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
