import { useEffect, useId, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import PageHeader from '../../components/admin/PageHeader';
import type { BusinessHour } from '../../types';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function BusinessHoursAdmin() {
  const uid = useId();
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('business_hours')
        .select('*')
        .order('weekday', { ascending: true });
      if (data) setHours(data as BusinessHour[]);
      setLoading(false);
    })();
  }, []);

  const update = async (h: BusinessHour, patch: Partial<BusinessHour>) => {
    setSavingId(h.id);
    setHours((p) => p.map((x) => (x.id === h.id ? { ...x, ...patch } : x)));
    await supabase.from('business_hours').update(patch).eq('id', h.id);
    setSavingId(null);
  };

  return (
    <>
      <PageHeader
        eyebrow="Business hours"
        title="When the studio is open"
        description="Toggle days open or closed and set the opening hours. Changes affect the live booking calendar."
      />

      {loading ? (
        <div className="grid gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-2xl bg-gradient-to-br from-blush-100/50 to-mauve-100/30"
            />
          ))}
        </div>
      ) : hours.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-mauve-300 bg-white/70 p-10 text-center text-sm text-espresso-600">
          Business hours haven't been set up yet. Add weekday rows to your Supabase
          <code className="mx-1 rounded bg-blush-100 px-1.5 py-0.5">business_hours</code>
          table (one per weekday).
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-mauve-200/50 bg-white shadow-soft">
          {hours.map((h) => (
            <div
              key={h.id}
              className="grid grid-cols-12 items-center gap-3 border-b border-mauve-100 px-5 py-4 last:border-b-0"
            >
              <div className="col-span-5 sm:col-span-3 font-serif text-lg text-espresso-900">
                {DAY_NAMES[h.weekday]}
              </div>

              <div className="col-span-7 sm:col-span-3 flex items-center gap-3">
                <button
                  onClick={() => update(h, { is_open: !h.is_open })}
                  className={`relative h-7 w-12 rounded-full transition ${
                    h.is_open ? 'bg-espresso-800' : 'bg-mauve-200'
                  }`}
                  role="switch"
                  aria-checked={h.is_open}
                  aria-label={`${DAY_NAMES[h.weekday]} open`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      h.is_open ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
                <span className="text-xs uppercase tracking-[0.18em] text-mauve-500">
                  {h.is_open ? 'Open' : 'Closed'}
                </span>
              </div>

              <div
                className={`col-span-12 sm:col-span-6 grid grid-cols-2 gap-3 transition-opacity ${
                  h.is_open ? '' : 'opacity-40 pointer-events-none'
                }`}
              >
                <div>
                  <label htmlFor={`${uid}-${h.weekday}-open`} className="label">Opens at</label>
                  <input
                    id={`${uid}-${h.weekday}-open`}
                    type="time"
                    className="input"
                    value={h.start_time?.slice(0, 5) || ''}
                    onChange={(e) =>
                      update(h, { start_time: `${e.target.value}:00` })
                    }
                  />
                </div>
                <div>
                  <label htmlFor={`${uid}-${h.weekday}-close`} className="label">Closes at</label>
                  <input
                    id={`${uid}-${h.weekday}-close`}
                    type="time"
                    className="input"
                    value={h.end_time?.slice(0, 5) || ''}
                    onChange={(e) => update(h, { end_time: `${e.target.value}:00` })}
                  />
                </div>
              </div>

              {savingId === h.id && (
                <div className="col-span-12 flex justify-end text-xs text-mauve-500">
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Saving…
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
