import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useDriverNet } from '../context/DriverNetContext';
import { VehicleGraphic } from '../components/common/VehicleGraphic';

const GROUPS = ['All', 'Four Wheeler', 'Two Wheeler', 'Commercial / Group'] as const;

export function VehiclesPage() {
  const { vehicles, drivers } = useDriverNet();
  const [group, setGroup] = useState<(typeof GROUPS)[number]>('All');

  const activeVehicles = vehicles.filter((v) => v.active);
  const filtered =
    group === 'All'
      ? activeVehicles
      : activeVehicles.filter((v) => v.categoryGroup === group);

  return (
    <div className="bg-white min-h-screen">
      {/* Teal & Navy Header */}
      <section className="bg-gradient-to-br from-teal-900 via-slate-900 to-blue-950 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-teal-300">
            <ShieldCheck className="w-4 h-4" />
            <span>Bring Your Own Vehicle · Not a Car Rental Platform</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight max-w-3xl">
            Vehicle categories our acting drivers are certified to operate
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            Customers already own their vehicles. Select your category below to match with verified acting drivers trained on your specific transmission, size, and licence class.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Interactive Filter Segmented Controls */}
        <div className="flex flex-wrap items-center gap-2 mb-10">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                group === g
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((vehicle) => {
            const matchingDrivers = drivers.filter(
              (d) => d.active && d.vehicleTypes.includes(vehicle.id)
            ).length;
            const isLuxury = vehicle.id === 'luxury-car' || vehicle.id === 'tourist-bus';

            return (
              <article
                key={vehicle.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition-all hover:shadow-lg ${
                  isLuxury
                    ? 'bg-slate-950 border-slate-800 text-white'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <div>
                  <VehicleGraphic vehicleId={vehicle.id} className="w-full h-36 mb-4" />
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <span className={isLuxury ? 'text-amber-400 font-medium' : 'text-teal-700 font-medium'}>
                      {vehicle.categoryGroup}
                    </span>
                    <span className={`font-mono tabular-nums ${isLuxury ? 'text-slate-400' : 'text-slate-500'}`}>
                      {matchingDrivers} qualified
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-xl">{vehicle.name}</h2>
                  <p className={`text-xs mt-1 ${isLuxury ? 'text-slate-400' : 'text-slate-500'}`}>
                    {vehicle.transmissionNote} · Typical: {vehicle.popularModels}
                  </p>
                  <p className={`text-sm mt-3 leading-relaxed ${isLuxury ? 'text-slate-300' : 'text-slate-600'}`}>
                    {vehicle.description}
                  </p>
                </div>

                <div className={`mt-5 pt-4 border-t ${isLuxury ? 'border-slate-800' : 'border-slate-100'}`}>
                  <Link
                    to={`/drivers?vehicle=${vehicle.id}`}
                    className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                      isLuxury ? 'text-amber-400 hover:text-amber-300' : 'text-blue-700 hover:text-blue-800'
                    }`}
                  >
                    <span>Find {vehicle.name} Drivers</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
