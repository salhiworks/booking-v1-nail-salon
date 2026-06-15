import { Link } from 'react-router-dom';

interface BrandProps {
  name: string;
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export default function Brand({ name, variant = 'dark', size = 'md' }: BrandProps) {
  const text = variant === 'dark' ? 'text-espresso-800' : 'text-ivory-50';
  const sub = variant === 'dark' ? 'text-mauve-500' : 'text-blush-200';
  const sizes = {
    sm: { mark: 'h-8 w-8 text-[15px]', name: 'text-base', tag: 'text-[10px]' },
    md: { mark: 'h-10 w-10 text-[17px]', name: 'text-lg', tag: 'text-[11px]' },
    lg: { mark: 'h-12 w-12 text-[19px]', name: 'text-2xl', tag: 'text-[12px]' },
  }[size];

  return (
    <Link to="/" className="group inline-flex items-center gap-3">
      <span
        className={`${sizes.mark} relative flex items-center justify-center rounded-full bg-gradient-to-br from-blush-200 via-rose-200 to-mauve-300 text-espresso-800 font-serif font-semibold shadow-soft ring-1 ring-mauve-300/40 transition-transform duration-500 group-hover:rotate-12`}
        aria-hidden
      >
        L
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-rose-300 ring-2 ring-white/80" />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`${sizes.name} font-serif font-medium tracking-tight ${text}`}>
          {name}
        </span>
        <span className={`${sizes.tag} uppercase tracking-[0.32em] ${sub} mt-1`}>
          Nail Studio
        </span>
      </span>
    </Link>
  );
}
