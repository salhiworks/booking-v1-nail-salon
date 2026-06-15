import { Link, NavLink } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Brand from '../Brand';

interface MobileTopbarProps {
  businessName: string;
  onSignOut: () => void;
}

const links = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/appointments', label: 'Appointments' },
  { to: '/admin/services', label: 'Services' },
  { to: '/admin/hours', label: 'Hours' },
  { to: '/admin/blocked', label: 'Blocked' },
  { to: '/admin/settings', label: 'Settings' },
];

export default function MobileTopbar({ businessName, onSignOut }: MobileTopbarProps) {
  return (
    <div className="sticky top-0 z-30 border-b border-mauve-200/40 bg-white/95 backdrop-blur md:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <Brand name={businessName} size="sm" />
        <button
          onClick={onSignOut}
          className="inline-flex items-center gap-1.5 rounded-full border border-mauve-200 bg-white px-3 py-1.5 text-xs font-medium text-espresso-800 hover:bg-blush-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          Out
        </button>
      </div>
      <div className="flex gap-1 overflow-x-auto px-4 pb-3">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={(l as any).end}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? 'border-espresso-800 bg-espresso-800 text-ivory-50'
                  : 'border-mauve-200 bg-white text-espresso-700 hover:bg-blush-50'
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}
