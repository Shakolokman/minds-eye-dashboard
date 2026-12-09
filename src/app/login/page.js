'use client';
import { useState } from 'react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const next = new URLSearchParams(window.location.search).get('next');
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, next }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      window.location.href = data.redirect || '/';
    } else {
      setError(data.error || 'Something went wrong. Try again.');
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-brand-surface border border-brand-slate/30 rounded-2xl p-6 shadow-2xl">
        <img src="/logo.png" alt="Mind's Eye" className="w-12 h-12 object-contain mx-auto mb-4" />
        <h1 className="text-xl font-display font-bold text-white text-center mb-1">Mind&apos;s Eye Dashboard</h1>
        <p className="text-sm text-brand-muted text-center mb-6">Log in to continue</p>

        <label className="block text-sm font-medium text-white mb-1.5" htmlFor="username">Username</label>
        <input id="username" autoComplete="username" autoCapitalize="none" value={username} onChange={e => setUsername(e.target.value)}
          className="w-full bg-brand-darker border border-brand-slate/50 rounded-lg px-3 py-2.5 text-sm text-white mb-4 focus:outline-none focus:border-brand-gold/60" required />

        <label className="block text-sm font-medium text-white mb-1.5" htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)}
          className="w-full bg-brand-darker border border-brand-slate/50 rounded-lg px-3 py-2.5 text-sm text-white mb-4 focus:outline-none focus:border-brand-gold/60" required />

        {error && <p className="text-sm text-red-400 mb-4">{error}</p>}

        <button type="submit" disabled={busy} className="btn-gold w-full text-sm disabled:opacity-60">
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </div>
  );
}
