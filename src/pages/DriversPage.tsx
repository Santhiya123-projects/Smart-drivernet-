import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Map, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useDriverNet } from '../context/DriverNetContext';
import { DriverProfile } from '../types/drivernet';
import { DriverCard } from '../components/drivers/DriverCard';
import { BookingModal } from '../components/booking/BookingModal';
import { RouteMap } from '../components/common/RouteMap';
import { DriverAvatar } from '../components/common/DriverAvatar';
import { CITY_COORDINATES, formatCurrency, resolveLocationCoords } from '../utils/format';

export function DriversPage() {
  const { drivers, vehicles, services } = useDriverNet();
  const [searchParams] = useSearchParams();

  const [locationQuery, setLocationQuery] = useState(searchParams.get('location') ?? '');
  const [pickup, setPickup] = useState(searchParams.get('location') ?? 'Chennai');
  const [destination, setDestination] = useState('Chennai Airport');
  const [travelDate, setTravelDate] = useState(searchParams.get('date') ?? '');
  const [travelTime, setTravelTime] = useState('09:00');
  const [vehicleType, setVehicleType] = useState(searchParams.get('vehicle') ?? '');
  const [serviceType, setServiceType] = useState(searchParams.get('service') ?? '');
  const [minExp, setMinExp] = useState(0);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [minBudget, setMinBudget] = useState(100);
  const [maxBudget, setMaxBudget] = useState(400);
  const [minRating, setMinRating] = useState(0);
  const [showMap, setShowMap] = useState(true);

  const [bookingDriver, setBookingDriver] = useState<DriverProfile | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const activeVehicles = vehicles.filter((v) => v.active);
  const activeServices = services.filter((s) => s.active);

  const pickupCoords = useMemo(
    () => resolveLocationCoords(pickup || locationQuery || 'Chennai', CITY_COORDINATES.Chennai),
    [pickup, locationQuery]
  );

  const destinationCoords = useMemo(
    () => resolveLocationCoords(destination, CITY_COORDINATES['Chennai Airport']),
    [destination]
  );

  const filteredDrivers = useMemo(() => {
    const q = locationQuery.trim().toLowerCase();
    return drivers.filter((d) => {
      if (!d.active) return false;
      if (q) {
        const hay = `${d.name} ${d.city} ${d.area} ${d.languages.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (vehicleType && !d.vehicleTypes.includes(vehicleType)) return false;
      if (serviceType && !d.serviceTypes.includes(serviceType)) return false;
      if (d.experienceYears < minExp) return false;
      if (onlyAvailable && !d.available) return false;
      if (onlyVerified && !d.verified) return false;
      if (d.pricing.hourlyRate < minBudget || d.pricing.hourlyRate > maxBudget) return false;
      if (d.rating < minRating) return false;
      return true;
    });
  }, [drivers, locationQuery, vehicleType, serviceType, minExp, onlyAvailable, onlyVerified, minBudget, maxBudget, minRating]);

  const comparedDrivers = useMemo(
    () => drivers.filter((d) => compareIds.includes(d.id)),
    [drivers, compareIds]
  );

  const toggleCompare = (driver: DriverProfile) => {
    setCompareIds((prev) => {
      if (prev.includes(driver.id)) return prev.filter((id) => id !== driver.id);
      if (prev.length >= 3) return [...prev.slice(1), driver.id];
      return [...prev, driver.id];
    });
  };

  const resetFilters = () => {
    setLocationQuery('');
    setVehicleType('');
    setServiceType('');
    setMinExp(0);
    setOnlyAvailable(false);
    setOnlyVerified(false);
    setMinBudget(100);
    setMaxBudget(400);
    setMinRating(0);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navy & Cyan Identity Header */}
      <section className="bg-gradient-to-r from-slate-950 via-blue-950 to-cyan-950 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-medium text-cyan-300">
              Search & Filter Verified Acting Drivers
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
              Find the right acting driver for your own vehicle
            </h1>
            <p className="text-sm text-slate-300">
              Filter by location, vehicle expertise, service category, experience, availability, hourly budget, and customer ratings.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowMap((s) => !s)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors"
            >
              <Map className="w-4 h-4 text-cyan-300" />
              <span>{showMap ? 'Hide Map View' : 'Show Map View'}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Filter Sidebar */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 space-y-5 lg:sticky lg:top-20">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 font-display font-semibold text-base text-slate-900">
                <SlidersHorizontal className="w-4 h-4 text-blue-700" />
                <span>Filter Drivers</span>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Current Location / Driver Search
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder="City, area, language..."
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Pickup</label>
                <input
                  type="text"
                  list="search-places"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Destination</label>
                <input
                  type="text"
                  list="search-places"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <datalist id="search-places">
                {Object.keys(CITY_COORDINATES).map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full px-2 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Time</label>
                <input
                  type="time"
                  value={travelTime}
                  onChange={(e) => setTravelTime(e.target.value)}
                  className="w-full px-2 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Vehicle Type (Own Vehicle)
              </label>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="">All Vehicle Types</option>
                {activeVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Service Type
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="">All Services</option>
                {activeServices.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-slate-700">Hourly Budget Range</span>
                <span className="font-mono tabular-nums text-blue-700 font-semibold">
                  ₹{minBudget} – ₹{maxBudget}
                </span>
              </div>
              <div className="space-y-2">
                <input
                  type="range"
                  min={100}
                  max={350}
                  step={10}
                  value={minBudget}
                  onChange={(e) => setMinBudget(Math.min(Number(e.target.value), maxBudget - 20))}
                  className="w-full accent-blue-700"
                />
                <input
                  type="range"
                  min={150}
                  max={450}
                  step={10}
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(Math.max(Number(e.target.value), minBudget + 20))}
                  className="w-full accent-blue-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Minimum Experience ({minExp}+ years)
              </label>
              <input
                type="range"
                min={0}
                max={12}
                value={minExp}
                onChange={(e) => setMinExp(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Minimum Rating
              </label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value={0}>Any Rating</option>
                <option value={4.5}>4.5 ★ and above</option>
                <option value={4.8}>4.8 ★ and above</option>
                <option value={4.9}>4.9 ★ and above</option>
              </select>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700"
                />
                <span>Available Now Only</span>
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyVerified}
                  onChange={(e) => setOnlyVerified(e.target.checked)}
                  className="rounded border-slate-300 text-blue-700"
                />
                <span>Licence Verified Only</span>
              </label>
            </div>
          </aside>

          {/* Main Results Area */}
          <div className="lg:col-span-9 space-y-6">
            {showMap && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
                <RouteMap
                  pickupCoords={pickupCoords}
                  pickupLabel={pickup || 'Pickup'}
                  destinationCoords={destinationCoords}
                  destinationLabel={destination || 'Destination'}
                  heightClass="h-64"
                  onLocateUser={(_coords, label) => {
                    setPickup(label);
                    setLocationQuery('');
                  }}
                  driversOnMap={filteredDrivers.map((d) => ({
                    id: d.id,
                    name: d.name,
                    lat: d.lat,
                    lng: d.lng,
                    rate: d.pricing.hourlyRate,
                  }))}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                Showing <span className="font-mono tabular-nums font-semibold text-slate-900">{filteredDrivers.length}</span> matching acting {filteredDrivers.length === 1 ? 'driver' : 'drivers'}
              </p>

              {compareIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCompareModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
                >
                  <span>Compare Selected ({compareIds.length})</span>
                </button>
              )}
            </div>

            {filteredDrivers.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
                <h3 className="font-display font-semibold text-xl text-slate-900">
                  No drivers match these filters
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Try clearing the location search, expanding your hourly budget range, or selecting a different vehicle type.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredDrivers.map((driver) => (
                  <DriverCard
                    key={driver.id}
                    driver={driver}
                    onBook={(d) => setBookingDriver(d)}
                    onCompareToggle={toggleCompare}
                    isCompared={compareIds.includes(driver.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compare Charges Modal */}
      {showCompareModal && comparedDrivers.length > 0 && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-slate-900">
                Compare Acting Driver Charges & Credentials
              </h2>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-x-auto p-6">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-3 pr-4 text-xs font-medium text-slate-500">Attribute</th>
                    {comparedDrivers.map((d) => (
                      <th key={d.id} className="py-3 px-4 min-w-[180px]">
                        <div className="flex items-center gap-2.5">
                          <DriverAvatar driver={d} size="sm" />
                          <div>
                            <div className="font-display font-semibold text-slate-900">{d.name}</div>
                            <div className="text-xs font-normal text-slate-500">{d.city}</div>
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums text-xs">
                  <tr>
                    <td className="py-3 pr-4 font-sans text-slate-600">Hourly Rate</td>
                    {comparedDrivers.map((d) => (
                      <td key={d.id} className="py-3 px-4 font-semibold text-slate-900">{formatCurrency(d.pricing.hourlyRate)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans text-slate-600">2 Hours Package</td>
                    {comparedDrivers.map((d) => (
                      <td key={d.id} className="py-3 px-4">{formatCurrency(d.pricing.twoHoursRate)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans text-slate-600">4 Hours Package</td>
                    {comparedDrivers.map((d) => (
                      <td key={d.id} className="py-3 px-4">{formatCurrency(d.pricing.fourHoursRate)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans text-slate-600">Half Day (6h)</td>
                    {comparedDrivers.map((d) => (
                      <td key={d.id} className="py-3 px-4">{formatCurrency(d.pricing.halfDayRate)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans text-slate-600">Full Day (10h)</td>
                    {comparedDrivers.map((d) => (
                      <td key={d.id} className="py-3 px-4 font-semibold text-blue-700">{formatCurrency(d.pricing.fullDayRate)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans text-slate-600">Outstation / Day</td>
                    {comparedDrivers.map((d) => (
                      <td key={d.id} className="py-3 px-4">{formatCurrency(d.pricing.outstationRatePerDay)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans text-slate-600">Night Allowance</td>
                    {comparedDrivers.map((d) => (
                      <td key={d.id} className="py-3 px-4">{formatCurrency(d.pricing.nightDrivingAllowance)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans text-slate-600">Experience</td>
                    {comparedDrivers.map((d) => (
                      <td key={d.id} className="py-3 px-4">{d.experienceYears} years</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans text-slate-600">Rating</td>
                    {comparedDrivers.map((d) => (
                      <td key={d.id} className="py-3 px-4">{d.rating.toFixed(1)} ★ ({d.totalReviews})</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-sans text-slate-600">Verification</td>
                    {comparedDrivers.map((d) => (
                      <td key={d.id} className={`py-3 px-4 font-sans font-medium ${d.verified ? 'text-emerald-700' : 'text-amber-600'}`}>
                        {d.verified ? 'Verified Licence' : 'Pending Review'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4" />
                    {comparedDrivers.map((d) => (
                      <td key={d.id} className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => {
                            setShowCompareModal(false);
                            setBookingDriver(d);
                          }}
                          className="w-full py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-sans font-semibold text-xs"
                        >
                          Book {d.name.split(' ')[0]}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {bookingDriver && (
        <BookingModal
          driver={bookingDriver}
          initialServiceId={serviceType || undefined}
          initialVehicleId={vehicleType || undefined}
          initialPickup={pickup || undefined}
          initialDestination={destination || undefined}
          onClose={() => setBookingDriver(null)}
        />
      )}
    </div>
  );
}
