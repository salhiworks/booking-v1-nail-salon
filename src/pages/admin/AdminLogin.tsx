import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, Mail } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';

export default function AdminLogin() {
  const { signIn } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error } = await signIn(email.trim(), password);
    setBusy(false);
    if (error) setError(error);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-ivory-100">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-ivory-100 via-blush-50 to-ivory-100" />
        <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-rose-200/40 blur-3xl" />
        <div className="absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-mauve-200/40 blur-3xl" />
      </div>

      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-espresso-700 hover:text-espresso-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to the studio
        </Link>

        <div className="rounded-3xl border border-mauve-200/50 bg-white/85 p-8 shadow-elegant backdrop-blur">
          <div className="eyebrow">Studio Manager</div>
          <h1 className="mt-3 font-serif text-3xl text-espresso-900">Welcome back</h1>
          <p className="mt-1 text-sm text-espresso-600">
            Sign in to manage appointments, services, and studio settings.
          </p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="admin-email" className="label">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve-400" />
                <input
                  id="admin-email"
                  type="email"
                  className="input pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>
            <div>
              <label htmlFor="admin-password" className="label">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve-400" />
                <input
                  id="admin-password"
                  type="password"
                  className="input pl-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-500">
                {error}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-espresso-500">
          Authorized studio staff only. Contact the owner for access.
        </p>
      </div>
    </div>
  );
}
