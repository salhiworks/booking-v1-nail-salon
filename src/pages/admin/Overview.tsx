import { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Scissors,
  TrendingUp,
} from 'lucide-react';
import { format, isAfter, parseISO, startOfDay } from 'date-fns';
import { supabase } from '../../lib/supabase';
import PageHeader from '../../components/admin/PageHeader';
import type { Appointment, AppointmentWithService, Service } from '../../types';
import { formatPrice } from '../../utils/format';
import { useBusinessSettings } from '../../hooks/useBusinessSettings';
import { businessToday, resolveTimeZone } from '../../utils/businessTime';

export default function Overview() {
  const [appointments, setAppointments] = useState<AppointmentWithService[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const { settings: businessSettings } = useBusinessSettings();
  // "Today" is the business's day; the device date only if the time zone setting is invalid.
  const timeZone = resolveTimeZone(businessSettings);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [apptRes, servRes] = await Promise.all([
          supabase
            .from('appointments')
            .select('*, services ( id, name, duration_minutes, price )')
            .order('appointment_date', { ascending: true })
            .order('start_time', { ascending: true }),
          supabase.from('services').select('*'),
        ]);
        if (!active) return;
        if (apptRes.data) setAppointments(apptRes.data as AppointmentWithService[]);
        if (servRes.data) setServices(servRes.data as Service[]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const today = timeZone ? businessToday(timeZone) : startOfDay(new Date());
    const upcoming = appointments.filter(
      (a) =>
        a.status !== 'cancelled' &&
        a.status !== 'completed' &&
        isAfter(parseISO(`${a.appointment_date}T00:00:00`), new Date(today.getTime() - 1))
    );
    const pending = appointments.filter((a) => a.status === 'pending');
    const completed = appointments.filter((a) => a.status === 'completed');
    const active = services.filter((s) => s.is_active);

    const upcomingNext = [...upcoming].slice(0, 6);

    return { upcoming, pending, completed, active, upcomingNext, today };
  }, [appointments, services, timeZone]);

  return (
    <>
      <PageHeader
        eyebrow="Studio overview"
        title="Welcome back to the studio"
        description="A quick look at upcoming bookings, pending requests, and active services."
      />

      {loading ? (
        <SkeletonGrid />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Metric
              icon={CalendarClock}
              label="Upcoming"
              value={stats.upcoming.length}
              tone="rose"
              hint="Confirmed & pending"
            />
            <Metric
              icon={CalendarCheck}
              label="Pending requests"
              value={stats.pending.length}
              tone="champagne"
              hint="Awaiting confirmation"
            />
            <Metric
              icon={CheckCircle2}
              label="Completed"
              value={stats.completed.length}
              tone="mauve"
              hint="All-time"
            />
            <Metric
              icon={Scissors}
              label="Active services"
              value={stats.active.length}
              tone="blush"
              hint="Live on the website"
            />
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-mauve-200/50 bg-white p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl text-espresso-900">Next appointments</h3>
                <span className="text-xs uppercase tracking-[0.2em] text-mauve-500">
                  {stats.upcomingNext.length} shown
                </span>
              </div>
              <div className="mt-5 divide-y divide-mauve-100">
                {stats.upcomingNext.length === 0 && (
                  <div className="rounded-xl border border-dashed border-mauve-200 bg-blush-50/50 p-6 text-center text-sm text-espresso-600">
                    No upcoming appointments yet.
                  </div>
                )}
                {stats.upcomingNext.map((a) => (
                  <UpcomingRow key={a.id} appt={a} />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-mauve-200/50 bg-gradient-to-br from-ivory-50 to-blush-50 p-6 shadow-soft">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-mauve-500" />
                <h3 className="font-serif text-xl text-espresso-900">Studio rhythm</h3>
              </div>
              <div className="mt-5 space-y-4 text-sm">
                <Row
                  label="This week"
                  value={`${countThisWeek(stats.upcoming, stats.today)} appointments`}
                />
                <Row label="Pending requests" value={`${stats.pending.length}`} />
                <Row label="Active services" value={`${stats.active.length}`} />
                <Row label="Total clients served" value={`${stats.completed.length}`} />
              </div>

              <div className="mt-6 rounded-xl bg-white/70 p-4 text-xs leading-relaxed text-espresso-600">
                Tip — confirm new requests within a day to keep the calendar tidy. Tap{' '}
                <span className="font-medium text-espresso-800">Appointments</span> to manage status.
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: any;
  label: string;
  value: number;
  hint?: string;
  tone: 'rose' | 'champagne' | 'mauve' | 'blush';
}) {
  const toneMap: Record<string, string> = {
    rose: 'from-rose-100 to-rose-200 text-rose-500',
    champagne: 'from-champagne-100 to-champagne-200 text-espresso-700',
    mauve: 'from-mauve-100 to-mauve-200 text-mauve-500',
    blush: 'from-blush-100 to-blush-200 text-mauve-500',
  };
  return (
    <div className="group rounded-2xl border border-mauve-200/50 bg-white p-5 shadow-soft transition-all duration-300 hover:shadow-elegant">
      <div className="flex items-start justify-between">
        <div
          className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${toneMap[tone]} ring-1 ring-white`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-5 font-serif text-4xl tracking-tight text-espresso-900">{value}</div>
      <div className="mt-1 text-sm font-medium text-espresso-800">{label}</div>
      {hint && <div className="mt-0.5 text-xs text-espresso-500">{hint}</div>}
    </div>
  );
}

function UpcomingRow({ appt }: { appt: AppointmentWithService }) {
  const status = appt.status;
  const dateStr = format(parseISO(`${appt.appointment_date}T00:00:00`), 'EEE, MMM d');
  const timeStr = appt.start_time?.slice(0, 5);

  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <div className="truncate font-medium text-espresso-900">
          {appt.full_name}
        </div>
        <div className="truncate text-xs text-espresso-500">
          {appt.services?.name || 'Service'} ·{' '}
          {appt.services?.price !== undefined ? formatPrice(appt.services.price) : ''}
        </div>
      </div>
      <div className="text-right">
        <div className="text-sm font-medium text-espresso-900">{dateStr}</div>
        <div className="text-xs text-espresso-500">{timeStr}</div>
      </div>
      <StatusBadge status={status} />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs uppercase tracking-[0.18em] text-mauve-500">{label}</span>
      <span className="font-medium text-espresso-900">{value}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: Appointment['status'] }) {
  const map: Record<Appointment['status'], string> = {
    pending: 'bg-champagne-100 text-espresso-700',
    confirmed: 'bg-mauve-100 text-mauve-500',
    cancelled: 'bg-rose-100 text-rose-500',
    completed: 'bg-blush-100 text-espresso-700',
  };
  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] ${map[status]}`}
    >
      {status}
    </span>
  );
}

function countThisWeek(appts: AppointmentWithService[], now: Date) {
  const day = now.getDay();
  const start = new Date(now);
  start.setDate(now.getDate() - day);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  return appts.filter((a) => {
    const d = parseISO(`${a.appointment_date}T00:00:00`);
    return d >= start && d < end;
  }).length;
}

function SkeletonGrid() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-36 animate-pulse rounded-2xl bg-gradient-to-br from-blush-100/60 to-mauve-100/30"
          />
        ))}
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-2xl bg-gradient-to-br from-blush-100/60 to-mauve-100/30 lg:col-span-2" />
        <div className="h-72 animate-pulse rounded-2xl bg-gradient-to-br from-blush-100/60 to-mauve-100/30" />
      </div>
    </>
  );
}
