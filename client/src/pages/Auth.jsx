import { useRef, useState } from 'react';
import { api } from '../api.js';
import BirthDate from '../components/BirthDate.jsx';
import Icon from '../components/Icon.jsx';
import Scene from '../components/Scene.jsx';

// Same login as server/src/demo.js.
const DEMO = { email: 'demo@example.com', password: 'tasklane-demo' };

function Password({ registering }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="field">
      <label htmlFor="password">Password</label>
      <div className="password">
        <input id="password" name="password" type={shown ? 'text' : 'password'} required minLength={registering ? 8 : undefined}
          placeholder={registering ? 'At least 8 characters' : 'Your password'} autoComplete={registering ? 'new-password' : 'current-password'} />
        <button type="button" className="icon" aria-label={shown ? 'Hide password' : 'Show password'} aria-pressed={shown} onClick={() => setShown(!shown)}>
          <Icon name={shown ? 'eyeOff' : 'eye'} />
        </button>
      </div>
    </div>
  );
}

// Phones show a welcome screen first, then the form on a sheet over the picture.
// Larger screens show the picture and the form side by side from the start.
export default function Auth({ onSignIn }) {
  const [started, setStarted] = useState(false);
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const heading = useRef(null);
  const registering = mode === 'register';

  const open = (next) => {
    setMode(next);
    setError('');
    setStarted(true);
    requestAnimationFrame(() => heading.current?.focus()); // not an input, which would open the keyboard
  };

  const fillDemo = (event) => {
    const { email, password } = event.currentTarget.form.elements;
    email.value = DEMO.email;
    password.value = DEMO.password;
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = Object.fromEntries(new FormData(event.target));
      onSignIn((await api(`/auth/${mode}`, { method: 'POST', body })).user);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className={started ? 'auth started' : 'auth'}>
      <section className="hero">
        <div className="hero-top">
          <button type="button" className="hero-back" onClick={() => setStarted(false)}><Icon name="left" />Back</button>
          <strong className="brand">Tasklane</strong>
        </div>
        <div className="hero-text">
          <h1>Let’s Get Started</h1>
          <p>Plan your day, track your deadlines and let AI do the typing.</p>
        </div>
        <Scene />
        <div className="welcome">
          <button type="button" className="accent" onClick={() => open('register')}>Sign Up</button>
          <p>Already have an account? <button type="button" className="link" onClick={() => open('login')}>Sign In</button></p>
        </div>
      </section>

      <section className="auth-form">
        <form onSubmit={submit} key={mode}>
          <div>
            <h2 ref={heading} tabIndex={-1}>{registering ? 'Create your account' : 'Welcome back'}</h2>
            <p className="muted">{registering ? 'It takes less than a minute.' : 'Sign in to see your tasks.'}</p>
          </div>
          {registering && <label>Full name<input name="name" required maxLength={80} placeholder="Your name" autoComplete="name" /></label>}
          <label>Email<input name="email" type="email" required placeholder="you@email.com" autoComplete="email" /></label>
          <Password registering={registering} />
          {registering && <BirthDate />}
          {error && <p className="error" role="alert">{error}</p>}
          <button className="accent submit" disabled={busy}>{busy ? 'One moment…' : registering ? 'Sign Up' : 'Sign In'}</button>
          <p className="switch-mode">
            {registering ? 'Already have an account?' : 'Don’t have an account?'}{' '}
            <button type="button" className="link" onClick={() => open(registering ? 'login' : 'register')}>{registering ? 'Sign In' : 'Sign Up'}</button>
          </p>
          {!registering && <button type="button" className="link demo" onClick={fillDemo}>Use demo login</button>}
        </form>
      </section>
    </div>
  );
}
