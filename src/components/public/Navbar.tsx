import { useEffect, useState } from 'react';
import { Menu, X, Calendar } from 'lucide-react';
import Brand from '../Brand';

interface NavbarProps {
  businessName: string;
  onBookClick: () => void;
}

const links = [
  { href: '#services', label: 'Services' },
  { href: '#about', label: 'About' },
  { href: '#booking', label: 'Booking' },
  { href: '#contact', label: 'Visit' },
];

export default function Navbar({ businessName, onBookClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'bg-ivory-50/85 backdrop-blur-xl border-b border-mauve-200/40 shadow-soft'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <Brand name={businessName} size="md" />

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="relative rounded-full px-4 py-2 text-sm font-medium text-espresso-700 transition-colors hover:text-espresso-900"
            >
              <span className="relative">
                {l.label}
                <span className="absolute -bottom-1 left-1/2 h-px w-0 -translate-x-1/2 bg-mauve-500 transition-all duration-300 group-hover:w-6" />
              </span>
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={onBookClick}
            className="group inline-flex items-center gap-2 rounded-full bg-espresso-800 px-5 py-2.5 text-sm font-medium text-ivory-50 shadow-elegant transition-all duration-300 hover:bg-espresso-900 hover:shadow-glow"
          >
            <Calendar className="h-4 w-4" />
            Book Appointment
          </button>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-full bg-white/80 p-2.5 text-espresso-800 shadow-soft ring-1 ring-mauve-200/50 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={`md:hidden transition-all duration-500 overflow-hidden ${
          open ? 'max-h-96' : 'max-h-0'
        }`}
      >
        <div className="mx-5 mb-4 rounded-2xl border border-mauve-200/50 bg-white/95 p-3 shadow-elegant backdrop-blur-xl">
          <div className="flex flex-col">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-espresso-700 hover:bg-blush-50"
              >
                {l.label}
              </a>
            ))}
            <button
              onClick={() => {
                setOpen(false);
                onBookClick();
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-espresso-800 px-4 py-3 text-sm font-medium text-ivory-50 hover:bg-espresso-900"
            >
              <Calendar className="h-4 w-4" />
              Book Appointment
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
