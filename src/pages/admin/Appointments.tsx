import { useEffect, useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Clock, Mail, Phone, Search, Sparkles, X, StickyNote } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import PageHeader from '../../components/admin/PageHeader';
import { formatPrice } from '../../utils/format';
import type {
  Appointment,
  AppointmentStatus,
  AppointmentWithService,
} from '../../types';

const STATUSES: AppointmentStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];

export default function Appointments() {
  const [appts, setAppts] = useState<AppointmentWithService[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | AppointmentStatus>('all');
  const [search, setSearch] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [detail, setDetail] = useState<AppointmentWithService | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchAppointments = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('appointments')
      .select('*, services ( id, name, duration_minutes, price )')
      .order('appointment_date', { ascending: false })
      .order('start_time', { ascending: false });
    if (data) setAppts(data as AppointmentWithService[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appts.filter((a) => {
      if (filter !== 'all' && a.status !== filter) return false;
      if (!q) return true;
      return (
        a.full_name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q) ||
        (a.services?.name || '').toLowerCase().includes(q)
      );
    });
  }, [appts, filter, search]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: appts.length };
    STATUSES.forEach((s) => (c[s] = 0));
    appts.forEach((a) => {
      c[a.status] = (c[a.status] || 0) + 1;
    });
    return c;
  }, [appts]);

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    setSavingId(id);
    setActionError(null);
    const prev = appts;
    setAppts((p) => p.map((a) => (a.id === id ? { ...a, status } : a)));
    const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
    setSavingId(null);
    if (error) {
      // The status goes back to what it was; an overlap with another booking is refused by the database.
      setAppts(prev);
      setActionError(error.code === '23P01' ? 'This time overlaps another booking.' : error.message || 'Could not update the status.');
    } else if (detail?.id === id) {
      setDetail({ ...detail, status });
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Appointments"
        title="Manage bookings"
        description="Confirm, complete, or cancel appointments. Filter by status or search by client."
      />

      {actionError && (
        <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-500">
          {actionError}
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <FilterPill
          active={filter === 'all'}
          onClick={() => setFilter('all')}
          label={`All (${counts.all || 0})`}
        />
        {STATUSES.map((s) => (
          <FilterPill
            key={s}
            active={filter === s}
            onClick={() => setFilter(s)}
            label={`${capitalize(s)} (${counts[s] || 0})`}
            tone={s}
          />
        ))}
        <div className="ml-auto relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mauve-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, service…"
            className="input w-72 pl-9"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-mauve-200/50 bg-white shadow-soft">
        {/* Desktop table */}
        <div className="hidden md:block">
          <div className="grid grid-cols-12 gap-3 border-b border-mauve-100 bg-blush-50/40 px-5 py-3 text-[11px] uppercase tracking-[0.18em] text-mauve-500">
            <div className="col-span-3">Client</div>
            <div className="col-span-3">Service</div>
            <div className="col-span-2">When</div>
            <div className="col-span-2">Contact</div>
            <div className="col-span-2 text-right">Status</div>
          </div>

          {loading ? (
            <div className="p-6 space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-xl bg-gradient-to-br from-blush-100/50 to-mauve-100/30"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState />
          ) : (
            filtered.map((a) => (
              <button
                key={a.id}
                onClick={() => setDetail(a)}
                className="grid w-full grid-cols-12 items-center gap-3 border-b border-mauve-100 px-5 py-4 text-left transition hover:bg-blush-50/40 last:border-b-0"
              >
                <div className="col-span-3 min-w-0">
                  <div className="truncate font-medium text-espresso-900">{a.full_name}</div>
                  {a.notes && (
                    <div className="mt-0.5 flex items-center gap-1 text-[11px] text-espresso-500">
                      <StickyNote className="h-3 w-3" />
                      Note attached
                    </div>
                  )}
                </div>
                <div className="col-span-3 min-w-0">
                  <div className="truncate text-sm text-espresso-800">
                    {a.services?.name || 'Service'}
                  </div>
                  <div className="text-xs text-espresso-500">
                    {a.services?.price !== undefined
                      ? `${formatPrice(a.services.price)} · ${a.services.duration_minutes} min`
                      : ''}
                  </div>
                </div>
                <div className="col-span-2 min-w-0">
                  <div className="text-sm text-espresso-800">
                    {format(parseISO(`${a.appointment_date}T00:00:00`), 'MMM d, yyyy')}
                  </div>
                  <div className="text-xs text-espresso-500">
                    {a.start_time?.slice(0, 5)} — {a.end_time?.slice(0, 5)}
                  </div>
                </div>
                <div className="col-span-2 min-w-0">
                  <div className="truncate text-xs text-espresso-700">{a.email}</div>
                  <div className="text-xs text-espresso-500">{a.phone}</div>
                </div>
                <div className="col-span-2 flex justify-end">
                  <StatusBadge status={a.status} />
                </div>
              </button>
            ))
          )}
        </div>

        {/* Mobile cards */}
        <div className="md:hidden">
          {loading ? (
            <div className="space-y-2 p-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-xl bg-gradient-to-br from-blush-100/50 to-mauve-100/30"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="divide-y divide-mauve-100">
              {filtered.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setDetail(a)}
                  className="block w-full px-4 py-4 text-left hover:bg-blush-50/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium text-espresso-900">{a.full_name}</div>
                      <div className="mt-0.5 text-xs text-espresso-500">
                        {a.services?.name} · {a.services?.duration_minutes} min
                      </div>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-xs text-espresso-700">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {format(parseISO(`${a.appointment_date}T00:00:00`), 'MMM d')} ·{' '}
                      {a.start_time?.slice(0, 5)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {a.phone}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {detail && (
        <Drawer
          appt={detail}
          onClose={() => setDetail(null)}
          onChangeStatus={(s) => updateStatus(detail.id, s)}
          saving={savingId === detail.id}
        />
      )}
    </>
  );
}

function Drawer({
  appt,
  onClose,
  onChangeStatus,
  saving,
}: {
  appt: AppointmentWithService;
  onClose: () => void;
  onChangeStatus: (s: AppointmentStatus) => void;
  saving: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="absolute inset-0 bg-espresso-900/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div className="relative ml-auto h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-elegant animate-fade-up sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <div className="eyebrow">Appointment</div>
            <h3 className="mt-3 font-serif text-2xl text-espresso-900">{appt.full_name}</h3>
          </div>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-mauve-200 text-espresso-700 hover:bg-blush-50"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <Detail label="Service" value={appt.services?.name || '—'} />
          <Detail
            label="When"
            value={`${format(
              parseISO(`${appt.appointment_date}T00:00:00`),
              'EEEE, MMM d, yyyy'
            )} · ${appt.start_time?.slice(0, 5)} — ${appt.end_time?.slice(0, 5)}`}
          />
          <Detail
            label="Price · duration"
            value={
              appt.services
                ? `${formatPrice(appt.services.price)} · ${appt.services.duration_minutes} min`
                : '—'
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <a
              href={`mailto:${appt.email}`}
              className="flex items-center gap-2 rounded-xl border border-mauve-200 bg-white px-3 py-2 text-sm text-espresso-800 hover:bg-blush-50"
            >
              <Mail className="h-4 w-4 text-mauve-500" />
              <span className="truncate">{appt.email}</span>
            </a>
            <a
              href={`tel:${appt.phone}`}
              className="flex items-center gap-2 rounded-xl border border-mauve-200 bg-white px-3 py-2 text-sm text-espresso-800 hover:bg-blush-50"
            >
              <Phone className="h-4 w-4 text-mauve-500" />
              <span className="truncate">{appt.phone}</span>
            </a>
          </div>
          {appt.notes && (
            <div className="rounded-xl border border-mauve-200/60 bg-blush-50/50 p-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-mauve-500">Notes</div>
              <div className="mt-1 text-sm text-espresso-800 leading-relaxed">{appt.notes}</div>
            </div>
          )}
        </div>

        <div className="mt-8">
          <div className="text-[11px] uppercase tracking-[0.18em] text-mauve-500">
            Update status
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                disabled={saving || appt.status === s}
                onClick={() => onChangeStatus(s)}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium capitalize transition ${
                  appt.status === s
                    ? 'border-espresso-800 bg-espresso-800 text-ivory-50'
                    : 'border-mauve-200 bg-white text-espresso-800 hover:bg-blush-50'
                } disabled:opacity-60`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-[0.18em] text-mauve-500">{label}</div>
      <div className="mt-1 text-sm font-medium text-espresso-900">{value}</div>
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  label,
  tone,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  tone?: AppointmentStatus;
}) {
  const ring =
    !active && tone === 'pending'
      ? 'ring-1 ring-champagne-200'
      : !active && tone === 'confirmed'
      ? 'ring-1 ring-mauve-200'
      : !active && tone === 'cancelled'
      ? 'ring-1 ring-rose-200'
      : !active && tone === 'completed'
      ? 'ring-1 ring-blush-200'
      : '';
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
        active
          ? 'border-espresso-800 bg-espresso-800 text-ivory-50'
          : `border-mauve-200 bg-white text-espresso-700 hover:bg-blush-50 ${ring}`
      }`}
    >
      {label}
    </button>
  );
}

function StatusBadge({ status }: { status: AppointmentStatus }) {
  const map: Record<AppointmentStatus, string> = {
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

function EmptyState() {
  return (
    <div className="p-12 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-blush-100 text-mauve-500">
        <Sparkles className="h-5 w-5" />
      </div>
      <div className="mt-4 font-serif text-lg text-espresso-900">No appointments found</div>
      <div className="text-sm text-espresso-600">
        Try a different filter or search term.
      </div>
    </div>
  );
}

function capitalize(s: string) {
  return s[0].toUpperCase() + s.slice(1);
}
