import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || '';
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '';

function isValidUrl(value: string): boolean {
  if (!value) return false;
  if (/PASTE_YOUR|YOUR_SUPABASE|your-project|your-anon/i.test(value)) return false;
  try {
    // Will throw if `value` is not a valid URL
    new URL(value);
    return value.startsWith('http://') || value.startsWith('https://');
  } catch {
    return false;
  }
}

export const hasSupabaseConfig =
  isValidUrl(rawUrl) && !!rawKey && !/PASTE_YOUR|your-anon/i.test(rawKey);

/** False when the URL or key is empty or still a placeholder from .env.example. */
export const isSupabaseConfigured = hasSupabaseConfig;

// Use harmless stub values if config is missing so the app can still render.
const url = hasSupabaseConfig ? rawUrl : 'https://placeholder.supabase.co';
const key = hasSupabaseConfig ? rawKey : 'placeholder-anon-key';

if (!hasSupabaseConfig) {
  // eslint-disable-next-line no-console
  console.warn(
    '[supabase] Missing or placeholder VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. ' +
      'Set them in .env and restart `npm run dev`. The UI will render, but database/auth calls will fail.'
  );
}

export const supabase: SupabaseClient = createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
