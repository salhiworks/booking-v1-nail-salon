import { Leaf, ShieldCheck, Heart, Brush } from 'lucide-react';

const values = [
  {
    icon: Leaf,
    title: 'Clean & considered',
    body: 'Non-toxic 10-free polishes, sanitized tools, and single-use files for every guest.',
  },
  {
    icon: ShieldCheck,
    title: 'Trained artisans',
    body: 'Our technicians train year-round in modern manicure, gel, and art techniques.',
  },
  {
    icon: Heart,
    title: 'Calm by design',
    body: 'A quiet, beautifully scented space — built for unhurried, restorative visits.',
  },
  {
    icon: Brush,
    title: 'Creative nail art',
    body: 'From understated chrome to bespoke painted designs — your idea, our hands.',
  },
];

export default function About() {
  return (
    <section id="about" className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-ivory-50 to-blush-50" />

      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center">
        {/* Image collage */}
        <div className="relative lg:col-span-6">
          <div className="grid grid-cols-6 grid-rows-6 gap-3 sm:gap-4">
            <div className="col-span-4 row-span-4 overflow-hidden rounded-3xl shadow-elegant ring-1 ring-mauve-200/50">
              <img
                src="https://images.unsplash.com/photo-1610992015734-2f4e0fb01fa6?auto=format&fit=crop&w=1200&q=80"
                alt="A calm nail studio interior with elegant manicure stations"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="col-span-2 row-span-3 overflow-hidden rounded-3xl shadow-soft ring-1 ring-mauve-200/50">
              <img
                src="https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=900&q=80"
                alt="Refined manicure detail with soft polish"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="col-span-2 row-span-3 overflow-hidden rounded-3xl shadow-soft ring-1 ring-mauve-200/50">
              <img
                src="https://images.unsplash.com/photo-1607779097040-26e80aa78e66?auto=format&fit=crop&w=900&q=80"
                alt="Creative nail art design"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="col-span-4 row-span-2 overflow-hidden rounded-3xl shadow-soft ring-1 ring-mauve-200/50">
              <img
                src="https://images.unsplash.com/photo-1583101362321-13c0c33c41a4?auto=format&fit=crop&w=1200&q=80"
                alt="Elegant manicure tools and polish bottles arranged tastefully"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          </div>

          {/* Signature plate */}
          <div className="absolute -bottom-6 left-6 right-6 rounded-2xl bg-white/95 p-5 shadow-elegant ring-1 ring-mauve-200/50 backdrop-blur sm:left-auto sm:right-8 sm:w-72">
            <div className="text-[11px] uppercase tracking-[0.2em] text-mauve-500">
              Signature ritual
            </div>
            <div className="mt-1 font-serif text-xl text-espresso-900">
              Hand soak · cuticle care · shaping · polish
            </div>
          </div>
        </div>

        {/* Text */}
        <div className="lg:col-span-6 lg:pl-6">
          <div className="eyebrow">About the Studio</div>
          <h2 className="mt-5 font-serif text-4xl tracking-tight text-espresso-900 sm:text-5xl">
            A modern nail studio,
            <br />
            <span className="italic text-mauve-500">designed to feel like a moment.</span>
          </h2>
          <p className="mt-6 text-base leading-relaxed text-espresso-700">
            Tucked into a quiet street, our studio brings together careful hands, clean tools, and a
            curated polish library — so every visit feels like a small ceremony for yourself.
            Whether you're after a glossy classic, a long-wear gel, or a painted detail nobody else
            has — you're in expert hands.
          </p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {values.map((v) => (
              <div
                key={v.title}
                className="group rounded-2xl border border-mauve-200/40 bg-white/70 p-5 shadow-soft transition-all duration-300 hover:bg-white hover:shadow-elegant"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blush-100 text-mauve-500 transition-colors group-hover:bg-mauve-500 group-hover:text-ivory-50">
                  <v.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-lg text-espresso-900">{v.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-espresso-600">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
