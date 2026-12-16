import { NavLink } from 'react-router-dom';
import Avatar from './Avatar.jsx';
import Icon from './Icon.jsx';

// The navigation on laptops. Smaller screens use the bar at the bottom instead.
export default function Sidebar({ user, onNewTask, onLogout }) {
  return (
    <aside className="sidebar">
      <strong className="side-brand">
        <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><rect width="32" height="32" rx="10" fill="#3366f6" /><path d="M9 16.5l5 5 9-11" fill="none" stroke="#e6f9ab" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Tasklane
      </strong>
      <button type="button" className="primary with-icon" onClick={onNewTask}><Icon name="plus" />New task</button>
      <nav aria-label="Main">
        <NavLink to="/" end><Icon name="home" />Tasks</NavLink>
        <NavLink to="/calendar"><Icon name="calendar" />Calendar</NavLink>
        <NavLink to="/profile"><Icon name="settings" />Settings</NavLink>
      </nav>
      <div className="side-user">
        <Avatar user={user} />
        <b>{user.name}</b>
        <button type="button" className="icon" aria-label="Log out" title="Log out" onClick={onLogout}><Icon name="logout" /></button>
      </div>
    </aside>
  );
}
