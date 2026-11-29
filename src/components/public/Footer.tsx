import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import Brand from '../Brand';

interface FooterProps {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
}

// Social profiles shown as footer icons. Add the studio's real profile URL to show one;
// an entry with an empty url stays hidden.
const SOCIAL_LINKS: { label: string; url: string; icon: typeof Instagram }[] = [
  { label: 'Instagram', url: '', icon: Instagram },
];

export default function Footer({
  businessName,
  businessEmail,
  businessPhone,
  businessAddress,
}: FooterProps) {
  return (
    <footer id="contact" className="relative overflow-hidden bg-espresso-900 text-ivory-100">
      <div className="pointer-events-none absolute inset-0 -z-0 opacity-40">
        <div className="absolute -left-32 top-10 h-64 w-64 rounded-full bg-mauve-500/30 blur-3xl" />
        <div className="absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-rose-400/20 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Brand name={businessName} variant="light" size="lg" />
            <p className="mt-6 max-w-md text-sm leading-relaxed text-blush-100/80">
              A modern nail studio offering refined manicures, glossy gels, restorative pedicures,
              and creative nail art — in a calm, beautifully designed space.
            </p>

            <div className="mt-8 flex items-center gap-3">
              {SOCIAL_LINKS.filter((s) => s.url).map(({ label, url, icon: Icon }) => (
                <a
                  key={label}
                  href={url}
                  aria-label={label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ivory-50/10 text-ivory-50 ring-1 ring-ivory-50/20 transition hover:bg-ivory-50/20"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
              <a
                href={`mailto:${businessEmail}`}
                aria-label="Email"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ivory-50/10 text-ivory-50 ring-1 ring-ivory-50/20 transition hover:bg-ivory-50/20"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="text-[11px] uppercase tracking-[0.22em] text-blush-200">Visit</div>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-blush-200" />
                <span>{businessAddress}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-blush-200" />
                <a className="hover:text-ivory-50" href={`tel:${businessPhone}`}>
                  {businessPhone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-blush-200" />
                <a className="hover:text-ivory-50" href={`mailto:${businessEmail}`}>
                  {businessEmail}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <div className="text-[11px] uppercase tracking-[0.22em] text-blush-200">Studio</div>
            <ul className="mt-4 space-y-2 text-sm text-blush-100/80">
              <li>
                <a href="#services" className="hover:text-ivory-50">
                  Services
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-ivory-50">
                  About
                </a>
              </li>
              <li>
                <a href="#booking" className="hover:text-ivory-50">
                  Booking
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <div className="text-[11px] uppercase tracking-[0.22em] text-blush-200">Hours</div>
            <ul className="mt-4 space-y-1.5 text-sm text-blush-100/80">
              <li className="flex justify-between gap-3">
                <span>Mon — Fri</span>
                <span className="text-ivory-50">10 — 19</span>
              </li>
              <li className="flex justify-between gap-3">
                <span>Saturday</span>
                <span className="text-ivory-50">10 — 17</span>
              </li>
              <li className="flex justify-between gap-3">
                <span>Sunday</span>
                <span className="text-ivory-50">Closed</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-ivory-50/10 pt-6 sm:flex-row sm:items-center">
          <div className="text-xs text-blush-100/60">
            © {new Date().getFullYear()} {businessName}. Crafted with care.
          </div>
          <div className="text-xs text-blush-100/60">
            By appointment only · Walk-ins as availability allows
          </div>
        </div>
      </div>
    </footer>
  );
}
