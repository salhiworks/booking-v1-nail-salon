import { useEffect, useId, useState } from 'react';
import { Save, Sparkles } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import PageHeader from '../../components/admin/PageHeader';
import type { BusinessSettings } from '../../types';
import { DEFAULT_TIME_ZONE, timeZoneOptions } from '../../utils/businessTime';

type FormState = {
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  slot_interval_minutes: number;
  booking_notice_hours: number;
  time_zone: string;
};

const TZ_REMINDER_KEY = 'bookingV1:tzReminderDismissed';

function readTzReminderDismissed(): boolean {
  try {
    return localStorage.getItem(TZ_REMINDER_KEY) === '1';
  } catch {
    return false;
  }
}

const blank: FormState = {
  business_name: '',
  business_email: '',
  business_phone: '',
  business_address: '',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  time_zone: 'America/New_York',
};

export default function BusinessSettingsAdmin() {
  const uid = useId();
  const [row, setRow] = useState<BusinessSettings | null>(null);
  const [form, setForm] = useState<FormState>(blank);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tzReminderDismissed, setTzReminderDismissed] = useState(readTzReminderDismissed);
  // The reminder follows the saved value (no row yet means the sample default applies).
  const savedTimeZone = row ? row.time_zone : DEFAULT_TIME_ZONE;
  const showTzReminder = !tzReminderDismissed && savedTimeZone === DEFAULT_TIME_ZONE;

  const dismissTzReminder = () => {
    setTzReminderDismissed(true);
    try {
      localStorage.setItem(TZ_REMINDER_KEY, '1');
    } catch {
      // Storage unavailable: the reminder stays hidden for this visit only.
    }
  };

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('business_settings')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();
      if (data) {
        setRow(data as BusinessSettings);
        setForm({
          business_name: data.business_name || '',
          business_email: data.business_email || '',
          business_phone: data.business_phone || '',
          business_address: data.business_address || '',
          slot_interval_minutes: data.slot_interval_minutes ?? 30,
          booking_notice_hours: data.booking_notice_hours ?? 2,
          time_zone: data.time_zone || 'America/New_York',
        });
      }
      setLoading(false);
    })();
  }, []);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      if (row) {
        const { data, error } = await supabase
          .from('business_settings')
          .update({ ...form, time_zone: form.time_zone.trim() || 'America/New_York' })
          .eq('id', row.id)
          .select()
          .single();
        if (error) throw error;
        setRow(data as BusinessSettings);
      } else {
        const { data, error } = await supabase
          .from('business_settings')
          .insert({ ...form, time_zone: form.time_zone.trim() || 'America/New_York' })
          .select()
          .single();
        if (error) throw error;
        setRow(data as BusinessSettings);
      }
      setSavedAt(new Date());
    } catch (e: any) {
      setError(e?.message || 'Could not save studio settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Studio settings"
        title="Your studio profile"
        description="These details power the public website footer, hero details, and the booking flow."
        actions={
          <button onClick={save} disabled={saving || loading} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        }
      />

      {loading ? (
        <div className="grid gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-gradient-to-br from-blush-100/50 to-mauve-100/30"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-5 rounded-2xl border border-mauve-200/50 bg-white p-6 shadow-soft">
            <h3 className="font-serif text-xl text-espresso-900">Studio profile</h3>
            <div>
              <label htmlFor={`${uid}-name`} className="label">Studio name</label>
              <input
                id={`${uid}-name`}
                className="input"
                value={form.business_name}
                onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                placeholder="Luxe Nail Studio"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-email`} className="label">Studio email</label>
                <input
                  id={`${uid}-email`}
                  type="email"
                  className="input"
                  value={form.business_email}
                  onChange={(e) => setForm({ ...form, business_email: e.target.value })}
                  placeholder="hello@studio.com"
                />
              </div>
              <div>
                <label htmlFor={`${uid}-phone`} className="label">Studio phone</label>
                <input
                  id={`${uid}-phone`}
                  className="input"
                  value={form.business_phone}
                  onChange={(e) => setForm({ ...form, business_phone: e.target.value })}
                  placeholder="(555) 555-0117"
                />
              </div>
            </div>
            <div>
              <label htmlFor={`${uid}-address`} className="label">Studio address</label>
              <textarea
                id={`${uid}-address`}
                rows={2}
                className="input"
                value={form.business_address}
                onChange={(e) => setForm({ ...form, business_address: e.target.value })}
                placeholder="128 Linden Ave, Suite 4 — San Francisco, CA"
              />
            </div>

            <h3 className="font-serif text-xl text-espresso-900 pt-2">Booking rules</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-slot`} className="label">Slot interval (minutes)</label>
                <input
                  id={`${uid}-slot`}
                  type="number"
                  min={5}
                  step={5}
                  className="input"
                  value={form.slot_interval_minutes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      slot_interval_minutes: Number(e.target.value) || 0,
                    })
                  }
                />
                <p className="mt-1.5 text-xs text-espresso-500">
                  How frequently new appointment start times appear in the calendar.
                </p>
              </div>
              <div>
                <label htmlFor={`${uid}-notice`} className="label">Booking notice (hours)</label>
                <input
                  id={`${uid}-notice`}
                  type="number"
                  min={0}
                  step={1}
                  className="input"
                  value={form.booking_notice_hours}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      booking_notice_hours: Number(e.target.value) || 0,
                    })
                  }
                />
                <p className="mt-1.5 text-xs text-espresso-500">
                  Earliest time a client can book ahead of "now".
                </p>
              </div>
              <div>
                <label htmlFor={`${uid}-tz`} className="label">Time Zone</label>
                <select
                  id={`${uid}-tz`}
                  className="input"
                  value={form.time_zone}
                  onChange={(e) => setForm({ ...form, time_zone: e.target.value })}
                >
                  {timeZoneOptions(form.time_zone).map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-espresso-500">
                  Bookings, availability and booking notice use this time zone.
                </p>
                {showTzReminder && (
                  <div className="mt-2 rounded-xl border border-mauve-200 bg-blush-50/50 px-3 py-2 text-xs text-espresso-700">
                    Is this your business's time zone? The sample setup uses {DEFAULT_TIME_ZONE}. Choose
                    yours so available times and booking notice are right.{' '}
                    <button
                      type="button"
                      onClick={dismissTzReminder}
                      className="font-medium underline underline-offset-2 hover:text-espresso-900"
                    >
                      It's correct
                    </button>
                  </div>
                )}
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-500">
                {error}
              </div>
            )}

            {savedAt && (
              <div role="status" className="rounded-xl border border-mauve-200 bg-blush-50/50 px-3 py-2 text-xs text-espresso-700">
                Saved · {savedAt.toLocaleTimeString()}
              </div>
            )}
          </div>

          <aside className="rounded-2xl border border-mauve-200/50 bg-gradient-to-br from-ivory-50 to-blush-50 p-6 shadow-soft">
            <Sparkles className="h-5 w-5 text-mauve-500" />
            <h3 className="mt-3 font-serif text-xl text-espresso-900">Preview</h3>
            <div className="mt-4 space-y-3 text-sm">
              <Row label="Studio name" value={form.business_name || '—'} />
              <Row label="Email" value={form.business_email || '—'} />
              <Row label="Phone" value={form.business_phone || '—'} />
              <Row label="Address" value={form.business_address || '—'} />
              <Row
                label="Slot interval"
                value={`${form.slot_interval_minutes} min`}
              />
              <Row
                label="Booking notice"
                value={`${form.booking_notice_hours} h`}
              />
            </div>

            <div className="mt-6 rounded-xl bg-white/70 p-4 text-xs leading-relaxed text-espresso-600">
              Updates here propagate to the public website footer, the booking flow, and the slot calendar.
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="shrink-0 text-[11px] uppercase tracking-[0.18em] text-mauve-500">
        {label}
      </span>
      <span className="text-right text-sm font-medium text-espresso-900">{value}</span>
    </div>
  );
}
