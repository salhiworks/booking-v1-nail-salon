import { Clock, ArrowUpRight, Sparkles } from 'lucide-react';
import type { Service } from '../../types';
import { formatDuration, formatPrice } from '../../utils/format';
import { imageForService } from '../../utils/serviceImage';

interface ServicesProps {
  services: Service[];
  loading: boolean;
  onSelectService: (service: Service) => void;
}

export default function Services({ services, loading, onSelectService }: ServicesProps) {
  return (
    <section id="services" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-ivory-50 via-ivory-100 to-ivory-50" />
        <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-mauve-300/60 to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="eyebrow justify-center">Our Services</div>
          <h2 className="mt-5 font-serif text-4xl tracking-tight text-espresso-900 sm:text-5xl">
            Considered care for
            <span className="italic text-mauve-500"> every nail. </span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-espresso-700">
            From understated classics to creative bespoke designs — every appointment is a small
            ritual of calm, comfort, and precise craftsmanship.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-[420px] animate-pulse rounded-3xl bg-gradient-to-br from-blush-100/60 to-mauve-100/40"
              />
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && services.length === 0 && (
          <div className="mt-14 rounded-3xl border border-dashed border-mauve-300/50 bg-white/60 p-12 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-mauve-400" />
            <h3 className="mt-4 font-serif text-2xl text-espresso-900">
              Our service menu is being curated.
            </h3>
            <p className="mt-2 text-sm text-espresso-600">
              Please check back soon — fresh signature services are on the way.
            </p>
          </div>
        )}

        {/* Grid */}
        {!loading && services.length > 0 && (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, i) => {
              const img = imageForService(service.name);
              return (
                <article
                  key={service.id}
                  className="group card-lift relative flex flex-col overflow-hidden rounded-3xl border border-mauve-200/40 bg-white shadow-soft hover:shadow-elegant"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={img}
                      alt={service.name}
                      className="aspect-[5/4] w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105"
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1200&q=80';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-espresso-900/45 via-espresso-900/0 to-transparent" />
                    <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-espresso-700 shadow-soft backdrop-blur">
                      <Clock className="h-3 w-3" />
                      {formatDuration(service.duration_minutes)}
                    </div>
                    <div className="absolute right-4 top-4 inline-flex rounded-full bg-espresso-900/90 px-3 py-1.5 text-xs font-semibold tracking-tight text-ivory-50 shadow-soft backdrop-blur">
                      {formatPrice(service.price)}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-serif text-2xl tracking-tight text-espresso-900">
                      {service.name}
                    </h3>
                    {service.description && (
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-espresso-600">
                        {service.description}
                      </p>
                    )}

                    <div className="mt-6 flex items-center justify-between border-t border-mauve-100 pt-4">
                      <div className="text-xs uppercase tracking-[0.2em] text-mauve-500">
                        Available by appointment
                      </div>
                      <button
                        onClick={() => onSelectService(service)}
                        className="group/btn inline-flex items-center gap-1.5 text-sm font-medium text-espresso-800 transition-colors hover:text-mauve-500"
                      >
                        Book
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
