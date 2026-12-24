import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Bell,
  CalendarCheck,
  Check,
  IndianRupee,
  LayoutDashboard,
  Star,
  UserCog,
  X,
} from 'lucide-react';
import { PortalLayout, PortalNavItem } from '../components/layout/PortalLayout';
import { useDriverNet } from '../context/DriverNetContext';
import { DriverAvatar } from '../components/common/DriverAvatar';
import { formatCurrency, formatDateShort } from '../utils/format';

const EARNINGS_TREND = [
  { month: 'Jul', earnings: 18400 },
  { month: 'Aug', earnings: 22900 },
  { month: 'Sep', earnings: 20150 },
  { month: 'Oct', earnings: 26800 },
  { month: 'Nov', earnings: 29400 },
  { month: 'Dec', earnings: 34200 },
];

export function DriverPortal() {
  const {
    drivers,
    bookings,
    reviews,
    vehicles,
    notifications,
    session,
    toggleDriverAvailability,
    updateDriverPricing,
    updateDriverProfile,
    updateBookingStatus,
    markNotificationRead,
    markAllNotificationsRead,
  } = useDriverNet();

  const activeDriver =
    session?.role === 'driver'
      ? drivers.find((d) => d.id === session.userId) ?? drivers[0]
      : drivers[0];

  const [tab, setTab] = useState('overview');

  // Local pricing draft
  const [hourlyRate, setHourlyRate] = useState(activeDriver.pricing.hourlyRate);
  const [twoHoursRate, setTwoHoursRate] = useState(activeDriver.pricing.twoHoursRate);
  const [fourHoursRate, setFourHoursRate] = useState(activeDriver.pricing.fourHoursRate);
  const [halfDayRate, setHalfDayRate] = useState(activeDriver.pricing.halfDayRate);
  const [fullDayRate, setFullDayRate] = useState(activeDriver.pricing.fullDayRate);
  const [outstationRatePerDay, setOutstationRatePerDay] = useState(activeDriver.pricing.outstationRatePerDay);
  const [nightDrivingAllowance, setNightDrivingAllowance] = useState(activeDriver.pricing.nightDrivingAllowance);
  const [extraHourRate, setExtraHourRate] = useState(activeDriver.pricing.extraHourRate);

  // Profile draft
  const [bio, setBio] = useState(activeDriver.bio);
  const [licenceNumber, setLicenceNumber] = useState(activeDriver.licenceNumber);
  const [experienceYears, setExperienceYears] = useState(activeDriver.experienceYears);
  const [languagesText, setLanguagesText] = useState(activeDriver.languages.join(', '));
  const [selectedVehicles, setSelectedVehicles] = useState<string[]>(activeDriver.vehicleTypes);

  const myBookings = useMemo(
    () => bookings.filter((b) => b.driverId === activeDriver.id),
    [bookings, activeDriver.id]
  );

  const pendingRequests = myBookings.filter((b) => b.status === 'pending');
  const upcomingBookings = myBookings.filter((b) => b.status === 'accepted' || b.status === 'in_progress');
  const completedBookings = myBookings.filter((b) => b.status === 'completed');

  const myReviews = useMemo(
    () => reviews.filter((r) => r.driverId === activeDriver.id),
    [reviews, activeDriver.id]
  );

  const myNotifications = useMemo(
    () => notifications.filter((n) => n.role === 'driver' || n.role === 'all'),
    [notifications]
  );

  const earnedFromBookings = completedBookings.reduce((s, b) => s + b.pricing.subtotal, 0);

  const navItems: PortalNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Booking Requests', icon: CalendarCheck, badgeCount: pendingRequests.length },
    { id: 'pricing', label: 'Pricing Management', icon: IndianRupee },
    { id: 'profile', label: 'Profile & Vehicles', icon: UserCog },
    { id: 'reviews', label: 'Ratings & Feedback', icon: Star },
    { id: 'notifications', label: 'Notifications', icon: Bell, badgeCount: myNotifications.filter((n) => !n.read).length },
  ];

  const handleSavePricing = (e: React.FormEvent) => {
    e.preventDefault();
    updateDriverPricing(activeDriver.id, {
      hourlyRate,
      twoHoursRate,
      fourHoursRate,
      halfDayRate,
      fullDayRate,
      outstationRatePerDay,
      nightDrivingAllowance,
      extraHourRate,
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateDriverProfile(activeDriver.id, {
      bio,
      licenceNumber,
      experienceYears,
      languages: languagesText.split(',').map((l) => l.trim()).filter(Boolean),
      vehicleTypes: selectedVehicles,
    });
  };

  const toggleVehicleSkill = (vid: string) => {
    setSelectedVehicles((prev) =>
      prev.includes(vid) ? prev.filter((id) => id !== vid) : [...prev, vid]
    );
  };

  return (
    <PortalLayout
      role="driver"
      portalTitle="Driver Portal"
      userName={activeDriver.name}
      userSubtitle={`${activeDriver.city} · ${activeDriver.verified ? 'Verified' : 'Pending Review'}`}
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      headerAction={
        <button
          type="button"
          onClick={() => toggleDriverAvailability(activeDriver.id)}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeDriver.available
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
          }`}
        >
          {activeDriver.available ? 'Status: Available' : 'Status: Busy'}
        </button>
      }
    >
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Demo Monthly Earnings</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-teal-800 mt-1">
                {formatCurrency(34200 + earnedFromBookings)}
              </div>
              <div className="text-xs text-emerald-700 mt-1">Includes completed trips</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Pending Requests</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-amber-600 mt-1">
                {pendingRequests.length}
              </div>
              <div className="text-xs text-slate-500 mt-1">Awaiting response</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Completed Trips</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">
                {activeDriver.completedTrips}
              </div>
              <div className="text-xs text-slate-500 mt-1">{activeDriver.experienceYears} years experience</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Customer Rating</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">
                {activeDriver.rating.toFixed(2)} ★
              </div>
              <div className="text-xs text-slate-500 mt-1">{activeDriver.totalReviews} verified reviews</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-display font-semibold text-lg text-slate-900">Earnings Overview (6 Months)</h2>
                  <p className="text-xs text-slate-500">Sample payout curve for driver demonstration</p>
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={EARNINGS_TREND}>
                    <defs>
                      <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0d9488" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `₹${v / 1000}k`} />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Area type="monotone" dataKey="earnings" stroke="#0d9488" strokeWidth={2.5} fill="url(#tealGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-teal-950 text-white rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div className="flex items-center gap-4">
                <DriverAvatar driver={activeDriver} size="lg" className="ring-2 ring-teal-400/40" />
                <div>
                  <div className="font-display font-bold text-lg">{activeDriver.name}</div>
                  <div className="text-xs text-teal-200">{activeDriver.badgeText}</div>
                  <div className="text-xs font-mono text-teal-300 mt-1">{activeDriver.licenceNumber}</div>
                </div>
              </div>
              <div className="space-y-2 text-xs text-teal-100 border-t border-teal-800 pt-4">
                <div className="flex justify-between"><span>Hourly Tariff</span><span className="font-mono">{formatCurrency(activeDriver.pricing.hourlyRate)}</span></div>
                <div className="flex justify-between"><span>Half Day (6h)</span><span className="font-mono">{formatCurrency(activeDriver.pricing.halfDayRate)}</span></div>
                <div className="flex justify-between"><span>Full Day (10h)</span><span className="font-mono">{formatCurrency(activeDriver.pricing.fullDayRate)}</span></div>
                <div className="flex justify-between"><span>Outstation / Day</span><span className="font-mono">{formatCurrency(activeDriver.pricing.outstationRatePerDay)}</span></div>
              </div>
              <button
                type="button"
                onClick={() => setTab('pricing')}
                className="w-full py-2.5 rounded-lg text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950"
              >
                Update My Service Charges
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="font-display font-bold text-lg text-slate-900">
              Pending Requests ({pendingRequests.length})
            </h2>
            {pendingRequests.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
                No pending booking requests right now.
              </div>
            ) : (
              pendingRequests.map((bk) => (
                <div key={bk.id} className="bg-white rounded-2xl border border-amber-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-mono text-amber-700 font-semibold">{bk.id} · New Request · {bk.serviceTypeName}</div>
                    <div className="font-display font-semibold text-lg text-slate-900">{bk.pickupLocation} → {bk.destination}</div>
                    <div className="text-xs text-slate-600">
                      Customer: {bk.customerName} ({bk.customerPhone}) · {formatDateShort(bk.travelDate)} at {bk.travelTime} · Own {bk.vehicleTypeName}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right mr-2">
                      <div className="text-[11px] text-slate-500">Est. Trip Fare</div>
                      <div className="font-mono tabular-nums font-bold text-slate-900">{formatCurrency(bk.pricing.subtotal)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(bk.id, 'accepted', activeDriver.name)}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white"
                    >
                      <Check className="w-3.5 h-3.5" /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(bk.id, 'rejected', activeDriver.name)}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold border border-red-200 text-red-700 hover:bg-red-50"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h2 className="font-display font-bold text-lg text-slate-900">
              Upcoming Confirmed Bookings ({upcomingBookings.length})
            </h2>
            {upcomingBookings.map((bk) => (
              <div key={bk.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-teal-700 font-semibold">{bk.id} · Accepted · {bk.vehicleTypeName}</div>
                  <div className="font-display font-semibold text-base text-slate-900">{bk.pickupLocation} → {bk.destination}</div>
                  <div className="text-xs text-slate-600">{bk.customerName} · {formatDateShort(bk.travelDate)} at {bk.travelTime}</div>
                </div>
                <button
                  type="button"
                  onClick={() => updateBookingStatus(bk.id, 'completed', activeDriver.name)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 shrink-0"
                >
                  Mark Trip Completed
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h2 className="font-display font-bold text-lg text-slate-900">
              Completed History ({completedBookings.length})
            </h2>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Route</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Driver Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {completedBookings.map((bk) => (
                    <tr key={bk.id}>
                      <td className="py-3 px-4 font-mono text-xs">{bk.id}</td>
                      <td className="py-3 px-4">{bk.customerName}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{bk.pickupLocation} → {bk.destination}</td>
                      <td className="py-3 px-4 font-mono text-xs">{formatDateShort(bk.travelDate)}</td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-teal-800">{formatCurrency(bk.pricing.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'pricing' && (
        <form onSubmit={handleSavePricing} className="bg-white rounded-2xl border border-slate-200 p-6 max-w-3xl space-y-6">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900">
              Manage Your Acting Driver Charges
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Changes made here immediately sync with the Customer booking calculator and comparison table across DriverNet.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Hourly Rate (₹)', val: hourlyRate, set: setHourlyRate },
              { label: '2 Hours Package (₹)', val: twoHoursRate, set: setTwoHoursRate },
              { label: '4 Hours Package (₹)', val: fourHoursRate, set: setFourHoursRate },
              { label: 'Half Day — 6 Hours (₹)', val: halfDayRate, set: setHalfDayRate },
              { label: 'Full Day — 10 Hours (₹)', val: fullDayRate, set: setFullDayRate },
              { label: 'Outstation / Day (₹)', val: outstationRatePerDay, set: setOutstationRatePerDay },
              { label: 'Night Driving Allowance (₹)', val: nightDrivingAllowance, set: setNightDrivingAllowance },
              { label: 'Extra Hour Rate (₹)', val: extraHourRate, set: setExtraHourRate },
            ].map((field) => (
              <div key={field.label}>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">{field.label}</label>
                <input
                  type="number"
                  min={50}
                  value={field.val}
                  onChange={(e) => field.set(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            ))}
          </div>

          <button type="submit" className="px-6 py-3 rounded-xl text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white">
            Save & Publish Updated Charges
          </button>
        </form>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-slate-200 p-6 max-w-3xl space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
            <DriverAvatar driver={activeDriver} size="lg" />
            <div>
              <h2 className="font-display font-bold text-xl text-slate-900">{activeDriver.name}</h2>
              <p className="text-xs text-slate-500">
                {activeDriver.city} · Joined {formatDateShort(activeDriver.joinedDate)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Licence Number</label>
              <input value={licenceNumber} onChange={(e) => setLicenceNumber(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 font-mono uppercase" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Experience (Years)</label>
              <input type="number" value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 font-mono" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Languages Known (comma-separated)</label>
              <input value={languagesText} onChange={(e) => setLanguagesText(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Short Bio</label>
              <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Vehicle Types You Can Drive
            </label>
            <div className="flex flex-wrap gap-2">
              {vehicles.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => toggleVehicleSkill(v.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selectedVehicles.includes(v.id)
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white">
            Save Profile & Skills
          </button>
        </form>
      )}

      {tab === 'reviews' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-display font-semibold text-lg text-slate-900">
            Customer Ratings & Feedback ({myReviews.length})
          </h2>
          {myReviews.map((rev) => (
            <div key={rev.id} className="pb-4 border-b border-slate-100 last:border-b-0">
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-slate-900">{rev.customerName}</span>
                <span className="font-mono text-xs text-slate-500">{formatDateShort(rev.createdAt)}</span>
              </div>
              <div className="text-xs text-amber-500 mt-0.5">{'★'.repeat(rev.rating)} · {rev.tripType}</div>
              <p className="text-sm text-slate-600 mt-2">{rev.comment}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-lg text-slate-900">Notifications</h2>
            <button type="button" onClick={() => markAllNotificationsRead('driver')} className="text-xs font-semibold text-teal-700 hover:underline">
              Mark all read
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {myNotifications.map((n) => (
              <div key={n.id} onClick={() => markNotificationRead(n.id)} className={`py-3.5 cursor-pointer ${n.read ? 'opacity-65' : ''}`}>
                <div className="text-sm font-semibold text-slate-900">{n.title}</div>
                <div className="text-xs text-slate-600 mt-0.5">{n.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
