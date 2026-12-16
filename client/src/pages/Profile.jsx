import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { shrinkPhoto } from '../photo.js';
import { isDark, setDark } from '../theme.js';
import Avatar from '../components/Avatar.jsx';
import BirthDate from '../components/BirthDate.jsx';
import Icon from '../components/Icon.jsx';

function Form({ button, onSubmit, children }) {
  const [message, setMessage] = useState({});
  const submit = async (event) => {
    event.preventDefault();
    const form = event.target;
    try {
      await onSubmit(Object.fromEntries(new FormData(form)), form);
      setMessage({ ok: 'Saved' });
    } catch (err) {
      setMessage({ error: err.message });
    }
  };
  return (
    <form onSubmit={submit} onInput={() => setMessage({})}>
      {children}
      {message.ok && <p className="ok" role="status">{message.ok}</p>}
      {message.error && <p className="error" role="alert">{message.error}</p>}
      <button className="primary">{button}</button>
    </form>
  );
}

// The picture itself and the link next to it both open the file picker.
function Photo({ user, onChange }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const save = async (request) => {
    setBusy(true);
    setError('');
    try {
      onChange((await request()).user);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const pick = (event) => {
    const file = event.target.files[0];
    event.target.value = ''; // so the same file can be picked again
    if (file) save(async () => api('/auth/me/avatar', { method: 'PUT', body: { image: await shrinkPhoto(file) } }));
  };
  const open = () => input.current.click();

  return (
    <div className="hello photo">
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      <button type="button" className="avatar-link" aria-label={user.avatarAt ? 'Change profile picture' : 'Add a profile picture'} disabled={busy} onClick={open}>
        <Avatar user={user} />
        <span className="photo-badge"><Icon name="camera" size={16} /></span>
      </button>
      <div>
        <h1>{user.name}</h1>
        <div className="photo-links">
          <button type="button" className="link" disabled={busy} onClick={open}>{busy ? 'Saving…' : user.avatarAt ? 'Change photo' : 'Add photo'}</button>
          {user.avatarAt && <button type="button" className="link danger" disabled={busy} onClick={() => save(() => api('/auth/me/avatar', { method: 'DELETE' }))}>Remove</button>}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </div>
  );
}

export default function Profile({ user, onChange, onLogout }) {
  const [dark, setDarkState] = useState(isDark);
  const [email, setEmail] = useState(user.email);
  const emailChanged = email.trim().toLowerCase() !== user.email;

  const toggleDark = () => {
    setDark(!dark);
    setDarkState(!dark);
  };

  return (
    <main className="profile">
      <div className="profile-top">
        <Link to="/" className="back"><Icon name="left" />Back</Link>
        <h2>Settings</h2>
      </div>
      <Photo user={user} onChange={onChange} />
        <Form
          button="Save details"
          onSubmit={async (data) =>
            onChange((await api('/auth/me', { method: 'PATCH', body: data })).user)
          }
        >
          <label>Full name<input name="name" defaultValue={user.name} required maxLength={80} /></label>
          <label>Email<input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={200} autoComplete="email" /></label>
          <BirthDate defaultValue={user.birthDate} />
          {emailChanged && (
            <label className="reveal">
              Current password
              <input name="currentPassword" type="password" required autoComplete="current-password" />
              <small className="muted">Needed to change your email, which you use to log in.</small>
            </label>
          )}
        </Form>
      <div className="settings">
        <button type="button" role="switch" aria-checked={dark} className="switch" onClick={toggleDark}>
          <Icon name="moon" />Dark mode<i aria-hidden="true" />
        </button>
        <details onToggle={(e) => { if (e.target.open) e.target.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }}>
          <summary><Icon name="lock" />Change password<Icon name="right" size={18} /></summary>
        <Form
          button="Update password"
          onSubmit={async ({ currentPassword, newPassword, confirm }, form) => {
            if (newPassword !== confirm) throw new Error('New passwords do not match');
            await api('/auth/password', { method: 'PUT', body: { currentPassword, newPassword } });
            form.reset();
          }}
        >
          <label>Current password<input name="currentPassword" type="password" required autoComplete="current-password" /></label>
          <label>New password<input name="newPassword" type="password" required minLength={8} autoComplete="new-password" /></label>
          <label>Confirm new password<input name="confirm" type="password" required autoComplete="new-password" /></label>
        </Form>
        </details>
      </div>
      <button className="with-icon logout" onClick={onLogout}><Icon name="logout" />Log out</button>
    </main>
  );
}
