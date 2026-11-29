import { useEffect, useId, useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Scissors, Sparkles, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import PageHeader from '../../components/admin/PageHeader';
import { formatPrice } from '../../utils/format';
import type { Service } from '../../types';

type ServiceForm = {
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
};

const blankForm: ServiceForm = {
  name: '',
  description: '',
  duration_minutes: 60,
  price: 50,
  is_active: true,
};

export default function ServicesAdmin() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Service | null>(null);
  const [creating, setCreating] = useState(false);

  const fetchServices = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setServices(data as Service[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const toggleActive = async (s: Service) => {
    const next = !s.is_active;
    setServices((p) => p.map((x) => (x.id === s.id ? { ...x, is_active: next } : x)));
    await supabase.from('services').update({ is_active: next }).eq('id', s.id);
  };

  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Manage your service menu"
        description="Add new services, edit pricing, and toggle availability. Deactivated services stay here but are hidden from the booking page."
        actions={
          <button onClick={() => setCreating(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            New service
          </button>
        }
      />

      {loading ? (
        <div className="grid gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-2xl bg-gradient-to-br from-blush-100/50 to-mauve-100/30"
            />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-mauve-300 bg-white/70 p-12 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-blush-100 text-mauve-500">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-serif text-2xl text-espresso-900">
            Build your service menu
          </h3>
          <p className="mt-1 text-sm text-espresso-600">
            Add your first nail service to get bookings on the public website.
          </p>
          <button
            onClick={() => setCreating(true)}
            className="btn-primary mt-6 inline-flex"
          >
            <Plus className="h-4 w-4" />
            Add a service
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-mauve-200/50 bg-white shadow-soft">
          <div className="hidden grid-cols-12 gap-3 border-b border-mauve-100 bg-blush-50/40 px-5 py-3 text-[11px] uppercase tracking-[0.18em] text-mauve-500 md:grid">
            <div className="col-span-5">Service</div>
            <div className="col-span-2">Duration</div>
            <div className="col-span-2">Price</div>
            <div className="col-span-1">Status</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          {services.map((s) => (
            <div
              key={s.id}
              className="grid grid-cols-12 items-center gap-3 border-b border-mauve-100 px-5 py-4 transition hover:bg-blush-50/30 last:border-b-0"
            >
              <div className="col-span-12 flex items-start gap-3 md:col-span-5">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blush-100 text-mauve-500">
                  <Scissors className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate font-medium text-espresso-900">{s.name}</div>
                  {s.description && (
                    <div className="line-clamp-2 text-xs text-espresso-500">
                      {s.description}
                    </div>
                  )}
                </div>
              </div>
              <div className="col-span-4 text-sm text-espresso-800 md:col-span-2">
                <span className="md:hidden text-[11px] uppercase tracking-[0.18em] text-mauve-500 mr-2">
                  Duration
                </span>
                {s.duration_minutes} min
              </div>
              <div className="col-span-4 text-sm text-espresso-800 md:col-span-2">
                <span className="md:hidden text-[11px] uppercase tracking-[0.18em] text-mauve-500 mr-2">
                  Price
                </span>
                {formatPrice(s.price)}
              </div>
              <div className="col-span-4 md:col-span-1">
                {s.is_active ? (
                  <span className="rounded-full bg-mauve-100 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-mauve-500">
                    Active
                  </span>
                ) : (
                  <span className="rounded-full bg-blush-100 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-espresso-500">
                    Hidden
                  </span>
                )}
              </div>
              <div className="col-span-12 flex items-center justify-end gap-2 md:col-span-2">
                <button
                  onClick={() => toggleActive(s)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-mauve-200 bg-white px-3 py-1.5 text-xs font-medium text-espresso-800 hover:bg-blush-50"
                >
                  {s.is_active ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Show
                    </>
                  )}
                </button>
                <button
                  onClick={() => setEditing(s)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-espresso-800 px-3 py-1.5 text-xs font-medium text-ivory-50 hover:bg-espresso-900"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(creating || editing) && (
        <ServiceModal
          initial={editing || undefined}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
          onSaved={(svc) => {
            if (editing) {
              setServices((p) => p.map((s) => (s.id === svc.id ? svc : s)));
            } else {
              setServices((p) => [svc, ...p]);
            }
            setEditing(null);
            setCreating(false);
          }}
        />
      )}
    </>
  );
}

function ServiceModal({
  initial,
  onClose,
  onSaved,
}: {
  initial?: Service;
  onClose: () => void;
  onSaved: (s: Service) => void;
}) {
  const uid = useId();
  const [form, setForm] = useState<ServiceForm>(
    initial
      ? {
          name: initial.name,
          description: initial.description ?? '',
          duration_minutes: initial.duration_minutes,
          price: Number(initial.price),
          is_active: initial.is_active,
        }
      : blankForm
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    if (!form.name.trim()) {
      setError('Please enter a service name.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (initial) {
        const { data, error } = await supabase
          .from('services')
          .update({
            name: form.name.trim(),
            description: form.description.trim() || null,
            duration_minutes: Math.max(5, Math.round(form.duration_minutes)),
            price: Number(form.price),
            is_active: form.is_active,
          })
          .eq('id', initial.id)
          .select()
          .single();
        if (error) throw error;
        onSaved(data as Service);
      } else {
        const { data, error } = await supabase
          .from('services')
          .insert({
            name: form.name.trim(),
            description: form.description.trim() || null,
            duration_minutes: Math.max(5, Math.round(form.duration_minutes)),
            price: Number(form.price),
            is_active: form.is_active,
          })
          .select()
          .single();
        if (error) throw error;
        onSaved(data as Service);
      }
    } catch (e: any) {
      setError(e?.message || 'Could not save the service.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        className="absolute inset-0 bg-espresso-900/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-elegant animate-scale-in">
        <div className="flex items-center justify-between border-b border-mauve-100 px-6 py-4">
          <div>
            <div className="eyebrow">{initial ? 'Edit service' : 'New service'}</div>
            <h3 className="mt-2 font-serif text-2xl text-espresso-900">
              {initial ? initial.name : 'Add a new service'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-mauve-200 text-espresso-700 hover:bg-blush-50"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div>
            <label htmlFor={`${uid}-name`} className="label">Service name</label>
            <input
              id={`${uid}-name`}
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Gel Manicure"
            />
          </div>
          <div>
            <label htmlFor={`${uid}-description`} className="label">Description</label>
            <textarea
              id={`${uid}-description`}
              rows={3}
              className="input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="A short, beautiful description of the service…"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${uid}-duration`} className="label">Duration (minutes)</label>
              <input
                id={`${uid}-duration`}
                type="number"
                min={5}
                step={5}
                className="input"
                value={form.duration_minutes}
                onChange={(e) =>
                  setForm({ ...form, duration_minutes: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div>
              <label htmlFor={`${uid}-price`} className="label">Price (USD)</label>
              <input
                id={`${uid}-price`}
                type="number"
                min={0}
                step={1}
                className="input"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) || 0 })}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-mauve-200 bg-blush-50/40 px-4 py-3">
            <div>
              <div className="text-sm font-medium text-espresso-900">Active</div>
              <div className="text-xs text-espresso-600">
                Active services appear on the public booking page.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...form, is_active: !form.is_active })}
              className={`relative h-7 w-12 rounded-full transition ${
                form.is_active ? 'bg-espresso-800' : 'bg-mauve-200'
              }`}
              role="switch"
              aria-checked={form.is_active}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                  form.is_active ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </label>

          {error && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-500">
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-mauve-100 px-6 py-4">
          <button onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button onClick={save} disabled={busy} className="btn-primary">
            {busy ? 'Saving…' : initial ? 'Save changes' : 'Create service'}
          </button>
        </div>
      </div>
    </div>
  );
}
