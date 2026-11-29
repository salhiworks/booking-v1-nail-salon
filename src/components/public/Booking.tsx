import { forwardRef, useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Scissors,
  Sparkles,
  User,
} from 'lucide-react';
import type {
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from '../../types';
import {
  generateAvailableSlots,
  toDateString,
  toTimeString,
} from '../../utils/availability';
import { formatDuration, formatPrice } from '../../utils/format';
import { supabase } from '../../lib/supabase';
import BookingStepper from './BookingStepper';
import CalendarPicker from './Calendar';

interface BookingProps {
  services: Service[];
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  settings: Pick<BusinessSettings, 'slot_interval_minutes' | 'booking_notice_hours'>;
  /** From resolveTimeZone: undefined while settings load, null when the setting is missing or invalid. */
  timeZone: string | null | undefined;
  /** True when the settings row has no time_zone column (older setup SQL). */
  timeZoneMissing: boolean;
  /** The services, hours, blocked dates or settings could not be loaded. */
  loadError: boolean;
  /** The load failed because the tables do not exist yet (fresh database). */
  setupMissing: boolean;
  onRetryLoad: () => void;
  selectedService: Service | null;
  onSelectedServiceConsumed: () => void;
}

/** How loading the chosen day's busy times went. */
type BusyStatus = 'loading' | 'ready' | 'missing' | 'error';

type FormData = {
  full_name: string;
  email: string;
  phone: string;
  notes: string;
};

const initialForm: FormData = { full_name: '', email: '', phone: '', notes: '' };

const Booking = forwardRef<HTMLDivElement, BookingProps>(function Booking(
  {
    services,
    businessHours,
    blockedDates,
    settings,
    timeZone,
    timeZoneMissing,
    loadError,
    setupMissing,
    onRetryLoad,
    selectedService,
    onSelectedServiceConsumed,
  },
  ref
) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [service, setService] = useState<Service | null>(null);
  const [date, setDate] = useState<Date | null>(null);
  const [slot, setSlot] = useState<TimeSlot | null>(null);
  const [form, setForm] = useState<FormData>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [existingAppointments, setExistingAppointments] = useState<
    { appointment_date: string; start_time: string; end_time: string }[]
  >([]);
  const [busyVersion, setBusyVersion] = useState(0);
  const [busyStatus, setBusyStatus] = useState<BusyStatus>('loading');

  // When an external CTA selects a service, jump to step 2
  useEffect(() => {
    if (selectedService) {
      setService(selectedService);
      setStep(2);
      setDate(null);
      setSlot(null);
      onSelectedServiceConsumed();
    }
  }, [selectedService, onSelectedServiceConsumed]);

  // Fetch the chosen day's busy times to compute availability. Visitors cannot read
  // appointments; get_booked_slots returns pending and confirmed times without personal data.
  useEffect(() => {
    setExistingAppointments([]);
    setBusyStatus('loading');
    if (!date) return;
    const dateStr = toDateString(date);
    let active = true;
    (async () => {
      const { data, error } = await supabase.rpc('get_booked_slots', { p_from: dateStr, p_to: dateStr });
      if (!active) return;
      if (error) {
        // Never treat a failed load as "every time is free".
        setBusyStatus(error.code === 'PGRST202' || error.code === '42883' ? 'missing' : 'error');
        return;
      }
      setBusyStatus('ready');
      setExistingAppointments(
        ((data ?? []) as { appointment_date: string; start_time: string; end_time: string }[]).map((row) => ({
          appointment_date: row.appointment_date,
          start_time: row.start_time,
          end_time: row.end_time,
        }))
      );
    })().catch(() => {
      if (active) setBusyStatus('error');
    });
    return () => {
      active = false;
    };
  }, [date, busyVersion]);

  const slots = useMemo<TimeSlot[]>(() => {
    if (!service || !date || !timeZone || busyStatus !== 'ready') return [];
    return generateAvailableSlots({
      selectedDate: date,
      service,
      businessHours,
      blockedDates,
      appointments: existingAppointments,
      settings,
      timeZone,
    });
  }, [service, date, businessHours, blockedDates, existingAppointments, settings, timeZone, busyStatus]);

  const canNextFromStep1 = !!service;
  const canNextFromStep2 = !!date && !!slot;
  const canSubmit =
    form.full_name.trim().length > 1 &&
    /^\S+@\S+\.\S+$/.test(form.email.trim()) &&
    form.phone.trim().length >= 6 &&
    !!service &&
    !!slot;

  const reset = () => {
    setStep(1);
    setService(null);
    setDate(null);
    setSlot(null);
    setForm(initialForm);
    setSubmitError(null);
  };

  const submit = async () => {
    if (!service || !slot) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      // IMPORTANT: insert only — do not call .select() afterward.
      const { error } = await supabase.from('appointments').insert({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service_id: service.id,
        appointment_date: toDateString(slot.start),
        start_time: toTimeString(slot.start),
        end_time: toTimeString(slot.end),
        status: 'pending',
        notes: form.notes.trim() || null,
      });
      if (error) {
        if (error.code === '23P01') {
          // Someone booked this time first: refresh busy times, back to time selection, keep the details.
          setSubmitError(error.message || 'That time was just booked. Please choose another time.');
          setSlot(null);
          setBusyVersion((v) => v + 1);
          setStep(2);
        } else {
          setSubmitError(
            error.message ||
              'We could not submit your appointment. Please try again or contact the studio.'
          );
        }
        return;
      }
      setStep(4);
    } catch (e: any) {
      setSubmitError(
        e?.message ||
          'We could not submit your appointment. Please try again or contact the studio.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="booking"
      ref={ref}
      className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-blush-50 via-ivory-50 to-ivory-100" />
        <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-rose-200/40 blur-3xl" />
        <div className="absolute -right-32 bottom-20 h-80 w-80 rounded-full bg-mauve-200/40 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="eyebrow justify-center">Reserve your nail session</div>
          <h2 className="mt-5 font-serif text-4xl tracking-tight text-espresso-900 sm:text-5xl">
            Book your appointment
          </h2>
          <p className="mt-4 text-base leading-relaxed text-espresso-700">
            Choose a service, pick a time that works for you, and we'll take care of the rest.
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-3xl border border-mauve-200/40 bg-white/80 p-6 shadow-elegant backdrop-blur-md sm:p-10">
          {loadError ? (
            setupMissing ? (
              <SetupNotice title={SETUP_FRESH_TITLE} detail={SETUP_SQL_DETAIL} />
            ) : (
              <LoadErrorNotice onRetry={onRetryLoad} />
            )
          ) : (
          <>
          <BookingStepper step={step} />

          <div className="mt-10">
            {step === 1 && (
              <StepService
                services={services}
                value={service}
                onChange={setService}
              />
            )}

            {step === 2 && service && (
              <StepDateTime
                service={service}
                date={date}
                slot={slot}
                onDate={(d) => {
                  setDate(d);
                  setSlot(null);
                }}
                onSlot={setSlot}
                slots={slots}
                businessHours={businessHours}
                blockedDates={blockedDates}
                bookingNoticeHours={settings.booking_notice_hours}
                timeZone={timeZone}
                timeZoneMissing={timeZoneMissing}
                busyStatus={busyStatus}
                onRetryBusy={() => setBusyVersion((v) => v + 1)}
                notice={submitError}
              />
            )}

            {step === 3 && service && slot && (
              <StepDetails
                form={form}
                onChange={setForm}
                service={service}
                slot={slot}
                submitError={submitError}
              />
            )}

            {step === 4 && service && slot && (
              <StepSuccess
                service={service}
                slot={slot}
                form={form}
                onAgain={reset}
              />
            )}
          </div>

          {/* Footer actions */}
          {step !== 4 && (
            <div className="mt-10 flex flex-col-reverse items-stretch gap-3 border-t border-mauve-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => {
                  if (step === 1) return;
                  setSubmitError(null);
                  setStep((s) => (Math.max(1, (s as number) - 1) as 1 | 2 | 3));
                }}
                disabled={step === 1}
                className="btn-ghost disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              {step < 3 && (
                <button
                  type="button"
                  onClick={() => {
                    setSubmitError(null);
                    setStep(((step as number) + 1) as 2 | 3);
                  }}
                  disabled={(step === 1 && !canNextFromStep1) || (step === 2 && !canNextFromStep2)}
                  className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              {step === 3 && (
                <button
                  type="button"
                  onClick={submit}
                  disabled={!canSubmit || submitting}
                  className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? 'Submitting…' : 'Request appointment'}
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </button>
              )}
            </div>
          )}
          </>
          )}
        </div>
      </div>
    </section>
  );
});

/* ---------- Setup and loading errors ---------- */
function SetupNotice({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="mt-6 rounded-xl border border-dashed border-rose-300 bg-rose-50 p-8 text-center">
      <div className="text-sm font-medium text-espresso-900">{title}</div>
      <div className="mt-1 text-xs text-espresso-600">{detail}</div>
    </div>
  );
}

function LoadErrorNotice({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="mt-6 rounded-xl border border-dashed border-rose-300 bg-rose-50 p-8 text-center">
      <div className="text-sm text-espresso-800">We couldn't load the available times. Please try again.</div>
      <button type="button" onClick={onRetry} className="btn-secondary mt-4">
        Try again
      </button>
    </div>
  );
}

const SETUP_FRESH_TITLE = "Online booking isn't set up yet.";
const SETUP_UPDATE_TITLE = 'Online booking needs a database update.';
const SETUP_SQL_DETAIL = 'Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor.';
const SETUP_UPDATE_DETAIL =
  'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.';
const SETUP_TIME_ZONE_DETAIL = 'Site owner: choose your business time zone in the dashboard Settings.';

export default Booking;

/* ---------- Step 1 ---------- */
function StepService({
  services,
  value,
  onChange,
}: {
  services: Service[];
  value: Service | null;
  onChange: (s: Service) => void;
}) {
  return (
    <div className="animate-fade-up">
      <h3 className="font-serif text-2xl text-espresso-900">Choose your service</h3>
      <p className="mt-1 text-sm text-espresso-600">
        Select the nail service you'd like to book today.
      </p>

      {services.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-mauve-300 bg-white/70 p-10 text-center text-sm text-espresso-600">
          New services are being added soon.
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {services.map((s) => {
            const selected = value?.id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onChange(s)}
                className={`group relative flex items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-300 ${
                  selected
                    ? 'border-espresso-800 bg-espresso-800/[0.04] shadow-elegant'
                    : 'border-mauve-200/60 bg-white hover:border-mauve-400 hover:shadow-soft'
                }`}
              >
                <div
                  className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl transition-colors ${
                    selected
                      ? 'bg-espresso-800 text-ivory-50'
                      : 'bg-blush-100 text-mauve-500 group-hover:bg-mauve-500 group-hover:text-ivory-50'
                  }`}
                >
                  <Scissors className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-serif text-lg text-espresso-900">{s.name}</div>
                      {s.description && (
                        <div className="mt-1 line-clamp-2 text-xs leading-relaxed text-espresso-600">
                          {s.description}
                        </div>
                      )}
                    </div>
                    <div
                      className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${
                        selected ? 'bg-espresso-800 text-ivory-50' : 'bg-blush-100 text-espresso-800'
                      }`}
                    >
                      {formatPrice(s.price)}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-xs text-espresso-600">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDuration(s.duration_minutes)}
                    </span>
                  </div>
                </div>
                {selected && (
                  <div className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-espresso-800 text-ivory-50">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- Step 2 ---------- */
function StepDateTime({
  service,
  date,
  slot,
  onDate,
  onSlot,
  slots,
  businessHours,
  blockedDates,
  bookingNoticeHours,
  timeZone,
  timeZoneMissing,
  busyStatus,
  onRetryBusy,
  notice,
}: {
  service: Service;
  date: Date | null;
  slot: TimeSlot | null;
  onDate: (d: Date) => void;
  onSlot: (s: TimeSlot) => void;
  slots: TimeSlot[];
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  bookingNoticeHours: number;
  timeZone: string | null | undefined;
  timeZoneMissing: boolean;
  busyStatus: BusyStatus;
  onRetryBusy: () => void;
  notice?: string | null;
}) {
  return (
    <div className="animate-fade-up">
      {notice && (
        <div role="alert" className="mb-6 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-500">
          {notice}
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-serif text-2xl text-espresso-900">Pick a date & time</h3>
          <p className="mt-1 text-sm text-espresso-600">
            Showing real-time availability for{' '}
            <span className="font-medium text-espresso-800">{service.name}</span> ·{' '}
            {formatDuration(service.duration_minutes)}.
          </p>
        </div>
        <div className="rounded-full bg-blush-100 px-3 py-1.5 text-xs uppercase tracking-[0.18em] text-mauve-500">
          {formatPrice(service.price)}
        </div>
      </div>

      {timeZone === null &&
        (timeZoneMissing ? (
          <SetupNotice title={SETUP_UPDATE_TITLE} detail={SETUP_UPDATE_DETAIL} />
        ) : (
          <SetupNotice title={SETUP_FRESH_TITLE} detail={SETUP_TIME_ZONE_DETAIL} />
        ))}

      {timeZone === undefined && (
        <div className="mt-8 rounded-xl border border-dashed border-mauve-200 bg-blush-50/50 p-8 text-center text-sm text-espresso-600">
          Loading available times…
        </div>
      )}

      {timeZone && (
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <CalendarPicker
          selected={date}
          onSelect={onDate}
          businessHours={businessHours}
          blockedDates={blockedDates}
          bookingNoticeHours={bookingNoticeHours}
          timeZone={timeZone}
        />

        <div className="rounded-2xl border border-mauve-200/50 bg-white/85 p-5 shadow-soft backdrop-blur">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-mauve-500">
            <CalendarDays className="h-3.5 w-3.5" />
            {date ? format(date, 'EEEE, MMMM d') : 'Select a date'}
          </div>

          {!date && (
            <div className="mt-6 rounded-xl border border-dashed border-mauve-200 bg-blush-50/50 p-8 text-center text-sm text-espresso-600">
              Pick a date to view available times.
            </div>
          )}

          {date && busyStatus === 'missing' && (
            <SetupNotice title={SETUP_UPDATE_TITLE} detail={SETUP_UPDATE_DETAIL} />
          )}

          {date && busyStatus === 'error' && <LoadErrorNotice onRetry={onRetryBusy} />}

          {date && busyStatus === 'loading' && (
            <div className="mt-6 rounded-xl border border-dashed border-mauve-200 bg-blush-50/50 p-8 text-center text-sm text-espresso-600">
              Loading available times…
            </div>
          )}

          {date && busyStatus === 'ready' && slots.length === 0 && (
            <div className="mt-6 rounded-xl border border-dashed border-mauve-200 bg-blush-50/50 p-8 text-center text-sm text-espresso-600">
              No availability for this date. Please try another day.
            </div>
          )}

          {date && busyStatus === 'ready' && slots.length > 0 && (
            <div className="mt-5 grid max-h-[360px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
              {slots.map((s) => {
                const selected =
                  slot && s.start.getTime() === slot.start.getTime();
                return (
                  <button
                    key={s.start.toISOString()}
                    type="button"
                    onClick={() => onSlot(s)}
                    className={`rounded-xl border px-2 py-2.5 text-sm font-medium transition-all duration-200 ${
                      selected
                        ? 'border-espresso-800 bg-espresso-800 text-ivory-50 shadow-elegant'
                        : 'border-mauve-200 bg-white text-espresso-800 hover:border-mauve-400 hover:bg-blush-50'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
}

/* ---------- Step 3 ---------- */
function StepDetails({
  form,
  onChange,
  service,
  slot,
  submitError,
}: {
  form: FormData;
  onChange: (f: FormData) => void;
  service: Service;
  slot: TimeSlot;
  submitError: string | null;
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-5 animate-fade-up">
      <div className="lg:col-span-3">
        <h3 className="font-serif text-2xl text-espresso-900">Your details</h3>
        <p className="mt-1 text-sm text-espresso-600">
          We use these only to confirm your appointment.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="booking-full-name" className="label">Full name</label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve-400" />
              <input
                id="booking-full-name"
                className="input pl-10"
                value={form.full_name}
                onChange={(e) => onChange({ ...form, full_name: e.target.value })}
                placeholder="Jane Doe"
                autoComplete="name"
              />
            </div>
          </div>
          <div>
            <label htmlFor="booking-email" className="label">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve-400" />
              <input
                id="booking-email"
                type="email"
                className="input pl-10"
                value={form.email}
                onChange={(e) => onChange({ ...form, email: e.target.value })}
                placeholder="you@email.com"
                autoComplete="email"
              />
            </div>
          </div>
          <div>
            <label htmlFor="booking-phone" className="label">Phone</label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve-400" />
              <input
                id="booking-phone"
                className="input pl-10"
                value={form.phone}
                onChange={(e) => onChange({ ...form, phone: e.target.value })}
                placeholder="(555) 555-0117"
                autoComplete="tel"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="booking-notes" className="label">Notes (optional)</label>
            <textarea
              id="booking-notes"
              rows={3}
              className="input"
              value={form.notes}
              onChange={(e) => onChange({ ...form, notes: e.target.value })}
              placeholder="Anything we should know — preferred polish shade, allergies, design ideas…"
            />
          </div>
        </div>

        {submitError && (
          <div role="alert" className="mt-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-500">
            {submitError}
          </div>
        )}
      </div>

      <AppointmentSummary service={service} slot={slot} />
    </div>
  );
}

/* ---------- Step 4 ---------- */
function StepSuccess({
  service,
  slot,
  form,
  onAgain,
}: {
  service: Service;
  slot: TimeSlot;
  form: FormData;
  onAgain: () => void;
}) {
  return (
    <div role="status" className="mx-auto max-w-2xl text-center animate-fade-up">
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-blush-100 via-rose-200 to-mauve-300 shadow-elegant">
        <Sparkles className="h-8 w-8 text-ivory-50" />
      </div>
      <h3 className="mt-6 font-serif text-3xl text-espresso-900">
        Appointment request received.
      </h3>
      <p className="mt-2 text-sm text-espresso-600">
        Thank you, {form.full_name.split(' ')[0] || 'friend'}. We've received your request and the
        studio will reach out shortly to confirm. A reminder will be sent to{' '}
        <span className="font-medium text-espresso-800">{form.email}</span>.
      </p>

      <div className="mt-8 grid gap-3 rounded-2xl border border-mauve-200/60 bg-white/80 p-6 text-left shadow-soft">
        <SummaryRow label="Service" value={service.name} />
        <SummaryRow label="Duration" value={formatDuration(service.duration_minutes)} />
        <SummaryRow label="Price" value={formatPrice(service.price)} />
        <SummaryRow
          label="When"
          value={`${format(slot.start, 'EEEE, MMMM d')} · ${slot.label}`}
        />
        <SummaryRow label="Status" value="Pending confirmation" pill />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button onClick={onAgain} className="btn-secondary">
          Book another appointment
        </button>
        <a href="#services" className="btn-ghost">
          Back to services
        </a>
      </div>
    </div>
  );
}

function AppointmentSummary({ service, slot }: { service: Service; slot: TimeSlot }) {
  return (
    <aside className="lg:col-span-2">
      <div className="rounded-2xl border border-mauve-200/50 bg-gradient-to-br from-ivory-50 to-blush-50 p-6 shadow-soft">
        <div className="text-[11px] uppercase tracking-[0.2em] text-mauve-500">
          Your appointment
        </div>
        <div className="mt-3 font-serif text-xl text-espresso-900">{service.name}</div>
        <div className="mt-4 space-y-3 text-sm text-espresso-700">
          <Row label="When" value={format(slot.start, 'EEE, MMM d · h:mm a')} />
          <Row label="Duration" value={formatDuration(service.duration_minutes)} />
          <Row label="Price" value={formatPrice(service.price)} />
        </div>
        <div className="mt-5 rounded-xl bg-white/70 p-4 text-xs leading-relaxed text-espresso-600">
          Need to change anything? Reply to your confirmation email or call the studio.
        </div>
      </div>
    </aside>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs uppercase tracking-[0.18em] text-mauve-500">{label}</span>
      <span className="text-right font-medium text-espresso-900">{value}</span>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  pill,
}: {
  label: string;
  value: string;
  pill?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs uppercase tracking-[0.18em] text-mauve-500">{label}</span>
      {pill ? (
        <span className="rounded-full bg-champagne-100 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-espresso-700">
          {value}
        </span>
      ) : (
        <span className="text-right font-medium text-espresso-900">{value}</span>
      )}
    </div>
  );
}
