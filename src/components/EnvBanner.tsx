import { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { hasSupabaseConfig } from '../lib/supabase';

export default function EnvBanner() {
  const [hidden, setHidden] = useState(false);
  if (hasSupabaseConfig || hidden) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-[60] mx-auto max-w-3xl px-4 pt-4">
      <div className="flex items-start gap-3 rounded-2xl border border-rose-200/70 bg-rose-50/95 px-4 py-3 text-sm text-rose-700 shadow-elegant backdrop-blur">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
        <div className="flex-1">
          <div className="font-medium text-rose-700">Supabase isn't configured yet.</div>
          <div className="mt-0.5 text-rose-600/90">
            Set <code className="rounded bg-rose-100 px-1 py-0.5 font-mono text-xs">VITE_SUPABASE_URL</code>{' '}
            and <code className="rounded bg-rose-100 px-1 py-0.5 font-mono text-xs">VITE_SUPABASE_ANON_KEY</code>{' '}
            in <code className="rounded bg-rose-100 px-1 py-0.5 font-mono text-xs">.env</code>, then restart{' '}
            <code className="rounded bg-rose-100 px-1 py-0.5 font-mono text-xs">npm run dev</code>. The UI is
            rendering, but bookings and admin sign-in will fail until set.
          </div>
        </div>
        <button
          onClick={() => setHidden(true)}
          className="shrink-0 rounded-full p-1 text-rose-500 hover:bg-rose-100"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
