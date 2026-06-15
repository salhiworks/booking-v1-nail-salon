import { NavLink } from 'react-router-dom';
import {
  CalendarDays,
  Gauge,
  LogOut,
  Scissors,
  Settings,
  ShieldOff,
  Clock,
} from 'lucide-react';
import Brand from '../Brand';

interface SidebarProps {
  businessName: string;
  email?: string | null;
  onSignOut: () => void;
}

const links = [
  { to: '/admin', icon: Gauge, label: 'Overview', end: true },
  { to: '/admin/appointments', icon: CalendarDays, label: 'Appointments' },
  { to: '/admin/services', icon: Scissors, label: 'Services' },
  { to: '/admin/hours', icon: Clock, label: 'Business Hours' },
  { to: '/admin/blocked', icon: ShieldOff, label: 'Blocked Dates' },
  { to: '/admin/settings', icon: Settings, label: 'Studio Settings' },
];

export default function Sidebar({ businessName, email, onSignOut }: SidebarProps) {
  return (
    <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-mauve-200/50 bg-white/85 backdrop-blur md:flex sticky top-0">
      <div className="px-5 pt-6 pb-4">
        <Brand name={businessName} size="md" />
      </div>

      <nav className="flex-1 px-3 py-2">
        <div className="px-3 pb-2 text-[10px] uppercase tracking-[0.22em] text-mauve-500">
          Manage
        </div>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={(l as any).end}
            className={({ isActive }) =>
              `group mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300 ${
                isActive
                  ? 'bg-espresso-800 text-ivory-50 shadow-soft'
                  : 'text-espresso-700 hover:bg-blush-50'
              }`
            }
          >
            <l.icon className="h-4 w-4" />
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-mauve-200/50 p-4">
        <div className="rounded-xl bg-blush-50/70 p-3">
          <div className="truncate text-xs font-medium text-espresso-900">{email || 'Studio admin'}</div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-mauve-500">Signed in</div>
        </div>
        <button
          onClick={onSignOut}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-mauve-200 bg-white px-3 py-2 text-sm font-medium text-espresso-800 transition hover:bg-blush-50"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
