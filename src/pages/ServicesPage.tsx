import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useDriverNet } from '../context/DriverNetContext';
import { GENERATED_IMAGES } from '../data/assets';

const THEME_STYLES = {
  royal: 'bg-white border-slate-200 hover:border-blue-400 text-slate-900',
  navy: 'bg-gradient-to-br from-slate-950 to-blue-950 border-slate-800 text-white',
  gold: 'bg-gradient-to-br from-neutral-950 to-amber-950/90 border-amber-500/35 text-white',
  teal: 'bg-gradient-to-br from-teal-50 to-white border-teal-200 text-slate-900',
  purple: 'bg-gradient-to-br from-indigo-950 to-slate-950 border-indigo-500/30 text-white',
};

export function ServicesPage() {
  const { services, drivers } = useDriverNet();
  const activeServices = services.filter((s) => s.active);

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header banner */}
      <section className="relative bg-slate-950 text-white py-16 overflow-hidden">
        <img
          src={GENERATED_IMAGES.serviceCorporate}
          alt="DriverNet corporate acting driver service"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-blue-950/50" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 max-w-3xl">
          <p className="text-sm font-medium text-cyan-300">Acting Driver Service Catalog</p>
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight">
            Specialized drivers for every occasion in your own vehicle
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            From emergency hospital runs and late-night safe returns to uniformed wedding chauffeurs and multi-day outstation road trips.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeServices.map((service, index) => {
            const isDark = ['navy', 'gold', 'purple'].includes(service.themeVariant);
            const matchingCount = drivers.filter(
              (d) => d.active && d.serviceTypes.includes(service.id)
            ).length;

            return (
              <article
                key={service.id}
                className={`rounded-2xl border overflow-hidden flex flex-col transition-shadow hover:shadow-lg ${THEME_STYLES[service.themeVariant]}`}
              >
                {service.imageUrl && (
                  <div className="h-44 overflow-hidden">
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-3">
                      <span className={`font-mono tabular-nums ${isDark ? 'text-amber-300' : 'text-blue-700'}`}>
                        {String(index + 1).padStart(2, '0')}. {service.shortTag}
                      </span>
                      <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
                        {matchingCount} {matchingCount === 1 ? 'driver' : 'drivers'}
                      </span>
                    </div>
                    <h2 className="font-display font-bold text-xl">{service.name}</h2>
                    <p className={`text-sm mt-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-current/10 flex items-center justify-between gap-3">
                    <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Suggested: {service.recommendedPackage.replace('_', ' ')}
                    </span>
                    <Link
                      to={`/drivers?service=${service.id}`}
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap ${
                        isDark ? 'text-amber-400 hover:text-amber-300' : 'text-blue-700 hover:text-blue-800'
                      }`}
                    >
                      <span>Book Driver</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
