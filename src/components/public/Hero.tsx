import { ArrowRight, Sparkles, Star } from 'lucide-react';

interface HeroProps {
  onBookClick: () => void;
}

export default function Hero({ onBookClick }: HeroProps) {
  return (
    <section className="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28">
      {/* Background tones */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-ivory-100 via-blush-50 to-ivory-50" />
        <div className="absolute -top-32 -left-24 h-80 w-80 rounded-full bg-rose-200/40 blur-3xl" />
        <div className="absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-mauve-200/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-champagne-200/40 blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:items-center">
        {/* Text */}
        <div className="lg:col-span-6 animate-fade-up">
          <div className="eyebrow mb-5">Premium Nail Studio</div>
          <h1 className="font-serif text-5xl leading-[1.02] tracking-tight text-espresso-900 sm:text-6xl lg:text-7xl">
            Beautifully kept nails,
            <br />
            <span className="italic text-mauve-500">crafted with care.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-espresso-700">
            A modern nail studio offering refined manicures, glossy gel finishes, restorative pedicures,
            and creative nail art — in a calm, beautifully designed space made for you.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button onClick={onBookClick} className="btn-primary">
              Book your appointment
              <ArrowRight className="h-4 w-4" />
            </button>
            <a href="#services" className="btn-secondary">
              Explore services
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[
                  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=facearea&facepad=2&w=120&h=120&q=80',
                  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=facearea&facepad=2&w=120&h=120&q=80',
                  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=120&h=120&q=80',
                ].map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt=""
                    className="h-9 w-9 rounded-full border-2 border-ivory-50 object-cover"
                  />
                ))}
              </div>
              <div className="flex items-center gap-1 text-sm text-espresso-700">
                <Star className="h-4 w-4 fill-mauve-500 text-mauve-500" />
                <span className="font-semibold">4.9</span>
                <span className="text-espresso-500">· loved by 1,200+ clients</span>
              </div>
            </div>
          </div>
        </div>

        {/* Visual */}
        <div className="relative lg:col-span-6 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <div className="relative">
            {/* Main image */}
            <div className="relative overflow-hidden rounded-[2rem] shadow-elegant ring-1 ring-mauve-300/40">
              <img
                src="https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1400&q=80"
                alt="Elegant manicured nails with soft polish at a premium nail studio"
                className="aspect-[4/5] w-full object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso-900/30 via-transparent to-transparent" />

              {/* Floating chip — appointment */}
              <div className="absolute bottom-6 left-6 right-6 flex items-center gap-3 rounded-2xl bg-white/90 p-4 shadow-elegant backdrop-blur-md ring-1 ring-mauve-200/60">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-mauve-500 text-ivory-50">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="text-xs uppercase tracking-[0.2em] text-mauve-500">Today's session</div>
                  <div className="font-serif text-lg text-espresso-900">Gel Manicure · 11:30 AM</div>
                </div>
              </div>
            </div>

            {/* Secondary image — overlap */}
            <div className="absolute -left-10 -bottom-10 hidden h-44 w-32 overflow-hidden rounded-2xl shadow-elegant ring-1 ring-mauve-300/40 sm:block">
              <img
                src="https://images.unsplash.com/photo-1607779097040-26e80aa78e66?auto=format&fit=crop&w=600&q=80"
                alt="Creative nail art detail in a refined nail studio"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Stat card */}
            <div className="absolute -right-6 top-10 hidden rounded-2xl bg-ivory-50/95 p-4 shadow-elegant ring-1 ring-mauve-200/60 backdrop-blur md:block">
              <div className="text-[11px] uppercase tracking-[0.2em] text-mauve-500">
                Curated polish library
              </div>
              <div className="mt-2 flex gap-1.5">
                {['#e8b9af', '#d99586', '#a85847', '#bf878d', '#dfbf82', '#8c4f57'].map((c) => (
                  <span
                    key={c}
                    className="h-6 w-6 rounded-full ring-2 ring-white"
                    style={{ background: c }}
                  />
                ))}
              </div>
              <div className="mt-2 text-sm text-espresso-700">
                <span className="font-serif text-base font-semibold">200+</span> shades on hand
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust strip */}
      <div className="mx-auto mt-20 max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-mauve-200/40 bg-white/60 p-6 backdrop-blur-md sm:grid-cols-4">
          {[
            { k: 'Sanitized tools', v: 'Hospital-grade' },
            { k: 'Non-toxic polish', v: '10-free formulas' },
            { k: 'By appointment', v: 'No long waits' },
            { k: 'Skilled technicians', v: 'Trained artisans' },
          ].map((item) => (
            <div key={item.k} className="text-center sm:text-left">
              <div className="text-[11px] uppercase tracking-[0.2em] text-mauve-500">{item.k}</div>
              <div className="mt-1 font-serif text-lg text-espresso-900">{item.v}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
