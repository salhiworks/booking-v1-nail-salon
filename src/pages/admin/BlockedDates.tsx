import { useEffect, useId, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { CalendarX2, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import PageHeader from '../../components/admin/PageHeader';
import type { BlockedDate } from '../../types';

export default function BlockedDatesAdmin() {
  const uid = useId();
  const [items, setItems] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('blocked_dates')
      .select('*')
      .order('blocked_date', { ascending: true });
    if (data) setItems(data as BlockedDate[]);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;
    setBusy(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('blocked_dates')
        .insert({ blocked_date: date, reason: reason.trim() || null })
        .select()
        .single();
      if (error) throw error;
      setItems((p) =>
        [...p, data as BlockedDate].sort((a, b) =>
          a.blocked_date.localeCompare(b.blocked_date)
        )
      );
      setDate('');
      setReason('');
    } catch (e: any) {
      setError(e?.message || 'Could not add the blocked date.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    setItems((p) => p.filter((x) => x.id !== id));
    await supabase.from('blocked_dates').delete().eq('id', id);
  };

  return (
    <>
      <PageHeader
        eyebrow="Blocked dates"
        title="Days the studio is unavailable"
        description="Add closure days, holidays, or trainings. Blocked dates will not appear in the booking calendar."
      />

      <form
        onSubmit={add}
        className="mb-8 grid gap-3 rounded-2xl border border-mauve-200/50 bg-white p-5 shadow-soft sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-3">
          <label htmlFor={`${uid}-date`} className="label">Date</label>
          <input
            id={`${uid}-date`}
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-7">
          <label htmlFor={`${uid}-reason`} className="label">Reason (optional)</label>
          <input
            id={`${uid}-reason`}
            className="input"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Closed for staff training, public holiday, etc."
          />
        </div>
        <div className="sm:col-span-2">
          <button disabled={busy} type="submit" className="btn-primary w-full">
            <Plus className="h-4 w-4" />
            {busy ? 'Adding…' : 'Add date'}
          </button>
        </div>
        {error && (
          <div className="sm:col-span-12 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-500">
            {error}
          </div>
        )}
      </form>

      {loading ? (
        <div className="grid gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-2xl bg-gradient-to-br from-blush-100/50 to-mauve-100/30"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-mauve-300 bg-white/70 p-10 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-blush-100 text-mauve-500">
            <CalendarX2 className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-serif text-xl text-espresso-900">No blocked dates</h3>
          <p className="mt-1 text-sm text-espresso-600">
            Add a date above to close the studio for that day.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-mauve-200/50 bg-white shadow-soft">
          {items.map((b) => (
            <div
              key={b.id}
              className="flex items-center gap-4 border-b border-mauve-100 px-5 py-4 last:border-b-0"
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blush-100 text-mauve-500">
                <CalendarX2 className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-espresso-900">
                  {format(parseISO(`${b.blocked_date}T00:00:00`), 'EEEE, MMMM d, yyyy')}
                </div>
                {b.reason && (
                  <div className="text-xs text-espresso-600 truncate">{b.reason}</div>
                )}
              </div>
              <button
                onClick={() => remove(b.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-500 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
