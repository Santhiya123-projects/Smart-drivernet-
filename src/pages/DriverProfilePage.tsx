import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Award, Calendar, CheckCircle2, Clock, Globe, ShieldCheck, Star } from 'lucide-react';
import { useDriverNet } from '../context/DriverNetContext';
import { DriverAvatar } from '../components/common/DriverAvatar';
import { WhatsAppButton } from '../components/common/WhatsAppButton';
import { RouteMap } from '../components/common/RouteMap';
import { PriceBreakdownCard } from '../components/common/PriceBreakdownCard';
import { BookingModal } from '../components/booking/BookingModal';
import { BookingPackageType } from '../types/drivernet';
import { formatCurrency, formatDateShort } from '../utils/format';

export function DriverProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { drivers, reviews, vehicles, services, estimatePrice, submitReview, session, customers } = useDriverNet();

  const driver = drivers.find((d) => d.id === id);
  const [showBooking, setShowBooking] = useState(searchParams.get('book') === '1');
  const [previewPackage, setPreviewPackage] = useState<BookingPackageType>('half_day');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewTripType, setReviewTripType] = useState('Personal Travel');

  const driverReviews = useMemo(
    () => reviews.filter((r) => r.driverId === id && r.approved),
    [reviews, id]
  );

  if (!driver) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-slate-900">Driver profile not found</h1>
        <p className="text-sm text-slate-600">This driver record may have been removed or reset.</p>
        <Link to="/drivers" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold">
          <ArrowLeft className="w-4 h-4" />
          Back to Driver Search
        </Link>
      </div>
    );
  }

  const livePreview = estimatePrice(driver.pricing, {
    packageType: previewPackage,
    hours: previewPackage === 'per_hour' ? 3 : 4,
    days: previewPackage === 'multiple_days' ? 3 : 1,
    extraHours: 0,
    distanceKm: previewPackage === 'outstation' || previewPackage === 'multiple_days' ? 220 : 25,
    includeNightDriving: previewPackage === 'night_driving',
    isEmergency: previewPackage === 'emergency',
    serviceTypeId: driver.serviceTypes[0] ?? 'personal-travel',
  });

  const activeCustomer =
    session?.role === 'customer'
      ? customers.find((c) => c.id === session.userId) ?? customers[0]
      : customers[0];

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    submitReview({
      driverId: driver.id,
      driverName: driver.name,
      customerId: activeCustomer?.id ?? 'cust-guest',
      customerName: activeCustomer?.name ?? 'Guest Customer',
      rating: reviewRating,
      comment: reviewComment.trim(),
      tripType: reviewTripType,
    });
    setReviewComment('');
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      {/* Top profile banner */}
      <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-teal-950 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/drivers" className="inline-flex items-center gap-1.5 text-xs text-blue-200 hover:text-white mb-6">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to All Acting Drivers
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <DriverAvatar driver={driver} size="xl" className="ring-2 ring-white/25" />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display font-bold text-3xl text-white">{driver.name}</h1>
                  {driver.verified && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300">
                      <ShieldCheck className="w-4 h-4" />
                      Licence Verified
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-300">
                  {driver.badgeText} · {driver.area}, {driver.city} · Member since {formatDateShort(driver.joinedDate)}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-200">
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {driver.rating.toFixed(1)} ({driver.totalReviews} reviews)
                  </span>
                  <span className="font-mono tabular-nums">{driver.experienceYears} years experience</span>
                  <span className="font-mono tabular-nums">{driver.completedTrips} trips completed</span>
                  <span className={driver.available ? 'text-emerald-300 font-medium' : 'text-amber-300 font-medium'}>
                    {driver.available ? 'Available for Booking' : 'Currently Busy'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <WhatsAppButton
                phone={driver.whatsapp}
                message={`Hello ${driver.name}, I found your profile on DriverNet and would like to inquire about booking you as an acting driver.`}
                label="WhatsApp Driver"
              />
              <button
                type="button"
                onClick={() => setShowBooking(true)}
                className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors"
              >
                Book This Driver
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-display font-semibold text-xl text-slate-900">About {driver.name.split(' ')[0]}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{driver.bio}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
              <div className="flex items-start gap-2.5">
                <Award className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-slate-500">Driving Licence</div>
                  <div className="font-mono text-xs font-semibold text-slate-900">{driver.licenceNumber}</div>
                  <div className="text-xs text-slate-600">{driver.licenceType} · Exp {driver.licenceExpiry}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Globe className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-slate-500">Languages Known</div>
                  <div className="font-medium text-slate-900">{driver.languages.join(', ')}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-slate-500">Typical Response Time</div>
                  <div className="font-mono tabular-nums font-medium text-slate-900">~{driver.responseTimeMinutes} minutes</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-slate-500">Verification Status</div>
                  <div className={`font-medium ${driver.verified ? 'text-emerald-700' : 'text-amber-600'}`}>
                    {driver.verified ? 'Admin Verified & Active' : 'Pending Document Review'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-display font-semibold text-xl text-slate-900">
              Vehicle Types & Service Expertise
            </h2>
            <div>
              <h3 className="text-xs font-medium text-slate-500 mb-2.5">Operates Customer-Owned Vehicles</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {driver.vehicleTypes.map((vid) => {
                  const v = vehicles.find((item) => item.id === vid);
                  return (
                    <div key={vid} className="flex items-center gap-2 text-sm text-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>{v?.name ?? vid}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-xs font-medium text-slate-500 mb-2.5">Specialised Services</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {driver.serviceTypes.map((sid) => {
                  const s = services.find((item) => item.id === sid);
                  return (
                    <div key={sid} className="flex items-center gap-2 text-sm text-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>{s?.name ?? sid}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-display font-semibold text-xl text-slate-900 mb-4">
              Operating Zone on OpenStreetMap
            </h2>
            <RouteMap
              pickupCoords={{ lat: driver.lat, lng: driver.lng }}
              pickupLabel={`${driver.name} — Base Area (${driver.area})`}
              heightClass="h-60"
            />
          </div>

          {/* Reviews & Submit Feedback */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-xl text-slate-900">
                Customer Reviews ({driverReviews.length})
              </h2>
              <span className="font-mono tabular-nums text-sm font-semibold text-amber-600">
                {driver.rating.toFixed(1)} ★ Avg
              </span>
            </div>

            {driverReviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews posted yet. Be the first to leave feedback after your trip.</p>
            ) : (
              <div className="space-y-4">
                {driverReviews.map((rev) => (
                  <div key={rev.id} className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold text-sm text-slate-900">{rev.customerName}</div>
                      <span className="text-xs text-slate-500 font-mono tabular-nums">{formatDateShort(rev.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                      <span className="text-amber-500 font-mono">{'★'.repeat(rev.rating)}</span>
                      <span>·</span>
                      <span>{rev.tripType}</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="pt-5 border-t border-slate-200 space-y-3">
              <h3 className="font-display font-semibold text-base text-slate-900">Submit Customer Feedback</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Rating</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    <option value={5}>5 Stars — Excellent</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Good</option>
                    <option value={2}>2 Stars — Fair</option>
                    <option value={1}>1 Star — Needs Improvement</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Trip Type</label>
                  <select
                    value={reviewTripType}
                    onChange={(e) => setReviewTripType(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share punctuality, driving comfort, and vehicle care feedback..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white"
              >
                Post Review
              </button>
            </form>
          </div>
        </div>

        {/* Right Sticky Rate Card & Live Estimator */}
        <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div>
              <h2 className="font-display font-semibold text-xl text-slate-900">
                Driver Rate Card
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Base tariffs set by {driver.name.split(' ')[0]} · Synced with Driver Portal
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                { label: 'Per Hour', val: driver.pricing.hourlyRate },
                { label: '2 Hours', val: driver.pricing.twoHoursRate },
                { label: '4 Hours', val: driver.pricing.fourHoursRate },
                { label: 'Half Day (6h)', val: driver.pricing.halfDayRate },
                { label: 'Full Day (10h)', val: driver.pricing.fullDayRate },
                { label: 'Outstation / Day', val: driver.pricing.outstationRatePerDay },
                { label: 'Night Allowance', val: driver.pricing.nightDrivingAllowance },
                { label: 'Extra Hour', val: driver.pricing.extraHourRate },
              ].map((row) => (
                <div key={row.label} className="rounded-lg bg-slate-50 px-3.5 py-2.5 flex flex-col">
                  <span className="text-[11px] text-slate-500">{row.label}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 mt-0.5">
                    {formatCurrency(row.val)}
                  </span>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Preview Live Estimate Package
              </label>
              <select
                value={previewPackage}
                onChange={(e) => setPreviewPackage(e.target.value as BookingPackageType)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value="per_hour">Per Hour (3 Hours)</option>
                <option value="two_hours">2 Hours Package</option>
                <option value="four_hours">4 Hours Package</option>
                <option value="half_day">Half Day (6 Hours)</option>
                <option value="full_day">Full Day (10 Hours)</option>
                <option value="outstation">Outstation Trip (220 km)</option>
                <option value="multiple_days">Multiple Days (3 Days)</option>
                <option value="night_driving">Night Driving</option>
                <option value="emergency">Emergency Priority</option>
              </select>
            </div>

            <PriceBreakdownCard breakdown={livePreview} title="Dynamic Estimate (incl. Rules)" compact />

            <button
              type="button"
              onClick={() => setShowBooking(true)}
              className="w-full py-3 rounded-xl text-sm font-semibold bg-blue-700 hover:bg-blue-800 text-white transition-colors"
            >
              Book {driver.name} Now
            </button>
          </div>
        </aside>
      </div>

      {showBooking && (
        <BookingModal driver={driver} onClose={() => setShowBooking(false)} />
      )}
    </div>
  );
}
