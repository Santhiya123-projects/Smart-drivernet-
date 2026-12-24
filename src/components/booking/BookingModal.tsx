import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, X } from 'lucide-react';
import { BookingPackageType, DriverProfile } from '../../types/drivernet';
import { useDriverNet } from '../../context/DriverNetContext';
import { PACKAGE_OPTIONS } from '../../utils/pricing';
import { CITY_COORDINATES, resolveLocationCoords } from '../../utils/format';
import { PriceBreakdownCard } from '../common/PriceBreakdownCard';
import { RouteMap } from '../common/RouteMap';
import { DriverAvatar } from '../common/DriverAvatar';
import { WhatsAppButton } from '../common/WhatsAppButton';

interface BookingModalProps {
  driver: DriverProfile;
  initialServiceId?: string;
  initialVehicleId?: string;
  initialPickup?: string;
  initialDestination?: string;
  onClose: () => void;
  onBooked?: (bookingId: string) => void;
}

export function BookingModal({
  driver,
  initialServiceId,
  initialVehicleId,
  initialPickup,
  initialDestination,
  onClose,
  onBooked,
}: BookingModalProps) {
  const { services, vehicles, customers, session, estimatePrice, createBooking } = useDriverNet();
  const activeServices = services.filter((s) => s.active);
  const activeVehicles = vehicles.filter((v) => v.active && driver.vehicleTypes.includes(v.id));
  const vehiclePool = activeVehicles.length ? activeVehicles : vehicles.filter((v) => v.active);

  const activeCustomer =
    session?.role === 'customer'
      ? customers.find((c) => c.id === session.userId) ?? customers[0]
      : customers[0];

  const [customerName, setCustomerName] = useState(activeCustomer?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState(activeCustomer?.phone ?? '');
  const [pickupLocation, setPickupLocation] = useState(initialPickup || `${driver.area}, ${driver.city}`);
  const [pickupCoords, setPickupCoords] = useState({ lat: driver.lat, lng: driver.lng });
  const [destination, setDestination] = useState(initialDestination || 'Chennai Airport');
  const [travelDate, setTravelDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [travelTime, setTravelTime] = useState('09:00');
  const [serviceTypeId, setServiceTypeId] = useState(
    initialServiceId || driver.serviceTypes[0] || activeServices[0]?.id || 'personal-travel'
  );
  const [vehicleTypeId, setVehicleTypeId] = useState(
    initialVehicleId && vehiclePool.some((v) => v.id === initialVehicleId)
      ? initialVehicleId
      : vehiclePool[0]?.id || 'car'
  );
  const [packageType, setPackageType] = useState<BookingPackageType>('four_hours');
  const [hours, setHours] = useState(4);
  const [days, setDays] = useState(2);
  const [extraHours, setExtraHours] = useState(0);
  const [includeNightDriving, setIncludeNightDriving] = useState(false);
  const [isEmergency, setIsEmergency] = useState(false);
  const [distanceKm, setDistanceKm] = useState(22);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const destinationCoords = useMemo(
    () => resolveLocationCoords(destination, { lat: driver.lat - 0.08, lng: driver.lng + 0.06 }),
    [destination, driver.lat, driver.lng]
  );

  const pricing = useMemo(
    () =>
      estimatePrice(driver.pricing, {
        packageType,
        hours,
        days,
        extraHours,
        distanceKm,
        includeNightDriving,
        isEmergency,
        serviceTypeId,
      }),
    [driver.pricing, estimatePrice, packageType, hours, days, extraHours, distanceKm, includeNightDriving, isEmergency, serviceTypeId]
  );

  const handlePickupChange = (val: string) => {
    setPickupLocation(val);
    setPickupCoords(resolveLocationCoords(val, pickupCoords));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || customerPhone.trim().length < 8) {
      setError('Please enter your name and a valid mobile number.');
      return;
    }
    if (!pickupLocation.trim() || !destination.trim()) {
      setError('Please specify both pickup location and destination.');
      return;
    }
    setError('');
    const serviceObj = services.find((s) => s.id === serviceTypeId);
    const vehicleObj = vehicles.find((v) => v.id === vehicleTypeId);

    const created = createBooking({
      customerId: activeCustomer?.id ?? 'cust-guest',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      driverId: driver.id,
      driverName: driver.name,
      driverPhone: driver.phone,
      pickupLocation: pickupLocation.trim(),
      pickupCoords,
      destination: destination.trim(),
      destinationCoords,
      distanceKm,
      travelDate,
      travelTime,
      serviceTypeId,
      serviceTypeName: serviceObj?.name ?? 'Personal Travel',
      vehicleTypeId,
      vehicleTypeName: vehicleObj?.name ?? 'Car',
      packageType,
      hours,
      days,
      extraHours,
      includeNightDriving,
      isEmergency,
      notes: notes.trim(),
      pricingInput: {
        driverPricing: driver.pricing,
        packageType,
        hours,
        days,
        extraHours,
        distanceKm,
        includeNightDriving,
        isEmergency,
        serviceTypeId,
      },
    });
    setConfirmedId(created.id);
    onBooked?.(created.id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <DriverAvatar driver={driver} size="sm" />
            <div className="min-w-0">
              <h2 className="font-display font-bold text-lg text-slate-900 truncate">
                Book {driver.name}
              </h2>
              <p className="text-xs text-slate-500">
                Acting driver for your own vehicle · {driver.area}, {driver.city}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
            aria-label="Close booking dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmedId ? (
          <div className="p-8 sm:p-12 text-center max-w-xl mx-auto space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <h3 className="font-display font-bold text-2xl text-slate-900">
                Booking Request Sent
              </h3>
              <p className="text-sm text-slate-600 mt-2">
                Your demo booking <span className="font-mono font-semibold text-slate-900">{confirmedId}</span> has been saved locally and sent to {driver.name}&apos;s Driver Portal queue.
              </p>
            </div>
            <PriceBreakdownCard breakdown={pricing} title="Saved Fare Estimate" compact />
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <WhatsAppButton
                phone={driver.whatsapp}
                message={`Hello ${driver.name}, I just booked you on DriverNet (Booking ID: ${confirmedId}) from ${pickupLocation} to ${destination} on ${travelDate} at ${travelTime}.`}
                label="Message Driver on WhatsApp"
              />
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-5">
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Your Name</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Mobile Number</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98400 00000"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Pickup Location</label>
                  <input
                    type="text"
                    list="drivernet-places"
                    value={pickupLocation}
                    onChange={(e) => handlePickupChange(e.target.value)}
                    placeholder="Area or landmark"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Destination</label>
                  <input
                    type="text"
                    list="drivernet-places"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Drop or city"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <datalist id="drivernet-places">
                  {Object.keys(CITY_COORDINATES).map((place) => (
                    <option key={place} value={place} />
                  ))}
                </datalist>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Travel Date
                  </label>
                  <input
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-1.5">
                    <Clock className="w-3.5 h-3.5" /> Travel Time
                  </label>
                  <input
                    type="time"
                    value={travelTime}
                    onChange={(e) => setTravelTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">Service Type</label>
                  <select
                    value={serviceTypeId}
                    onChange={(e) => setServiceTypeId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {activeServices.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Your Vehicle Type (Own Vehicle)
                  </label>
                  <select
                    value={vehicleTypeId}
                    onChange={(e) => setVehicleTypeId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {vehiclePool.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.transmissionNote})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-2">Pricing Package</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PACKAGE_OPTIONS.map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setPackageType(pkg.id)}
                      className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                        packageType === pkg.id
                          ? 'border-blue-600 bg-blue-50 text-blue-800 font-semibold'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="truncate">{pkg.shortLabel}</div>
                      <div className="text-[10px] opacity-75 truncate">{pkg.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {(packageType === 'per_hour' || packageType === 'night_driving' || packageType === 'emergency') && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Hours</label>
                    <input
                      type="number"
                      min={1}
                      max={24}
                      value={hours}
                      onChange={(e) => setHours(Number(e.target.value) || 1)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono tabular-nums"
                    />
                  </div>
                )}
                {(packageType === 'outstation' || packageType === 'multiple_days') && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Days</label>
                    <input
                      type="number"
                      min={packageType === 'multiple_days' ? 2 : 1}
                      max={30}
                      value={days}
                      onChange={(e) => setDays(Number(e.target.value) || 1)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono tabular-nums"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Extra Hours</label>
                  <input
                    type="number"
                    min={0}
                    max={12}
                    value={extraHours}
                    onChange={(e) => setExtraHours(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Est. Distance (km)</label>
                  <input
                    type="number"
                    min={2}
                    max={2500}
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(Math.max(2, Number(e.target.value) || 2))}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeNightDriving}
                    onChange={(e) => setIncludeNightDriving(e.target.checked)}
                    className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span>Include Night Driving Allowance</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isEmergency}
                    onChange={(e) => setIsEmergency(e.target.checked)}
                    className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span>Emergency Priority Dispatch</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Vehicle Model & Trip Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="E.g., Own Honda City Automatic, parking gate code, senior citizens onboard..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <RouteMap
                pickupCoords={pickupCoords}
                pickupLabel={pickupLocation}
                destinationCoords={destinationCoords}
                destinationLabel={destination}
                heightClass="h-52"
                onDistanceCalculated={(km) => setDistanceKm(km)}
                onLocateUser={(coords, label) => {
                  setPickupCoords(coords);
                  setPickupLocation(label);
                }}
              />

              <PriceBreakdownCard breakdown={pricing} />

              <button
                type="submit"
                className="w-full py-3 px-5 rounded-xl text-sm font-semibold bg-blue-700 hover:bg-blue-800 text-white transition-colors shadow-sm"
              >
                Confirm Acting Driver Booking
              </button>
              <p className="text-[11px] text-slate-500 text-center">
                Simulated booking saved to LocalStorage for demonstration. No payment is charged.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
