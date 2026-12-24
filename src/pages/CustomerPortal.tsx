import React, { useMemo, useState } from 'react';
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  LayoutDashboard,
  Scale,
  Search,
  Star,
  User,
} from 'lucide-react';
import { PortalLayout, PortalNavItem } from '../components/layout/PortalLayout';
import { useDriverNet } from '../context/DriverNetContext';
import { DriverProfile } from '../types/drivernet';
import { DriverCard } from '../components/drivers/DriverCard';
import { BookingModal } from '../components/booking/BookingModal';
import { WhatsAppButton } from '../components/common/WhatsAppButton';
import { formatCurrency, formatDateShort } from '../utils/format';

export function CustomerPortal() {
  const {
    customers,
    drivers,
    bookings,
    notifications,
    session,
    updateBookingStatus,
    updateCustomerProfile,
    submitReview,
    markNotificationRead,
    markAllNotificationsRead,
  } = useDriverNet();

  const activeCustomer =
    session?.role === 'customer'
      ? customers.find((c) => c.id === session.userId) ?? customers[0]
      : customers[0];

  const [tab, setTab] = useState('overview');
  const [searchQ, setSearchQ] = useState('');
  const [bookingDriver, setBookingDriver] = useState<DriverProfile | null>(null);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all');
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  // Profile form state
  const [pName, setPName] = useState(activeCustomer.name);
  const [pPhone, setPPhone] = useState(activeCustomer.phone);
  const [pCity, setPCity] = useState(activeCustomer.city);
  const [pAddress, setPAddress] = useState(activeCustomer.address);

  const myBookings = useMemo(
    () => bookings.filter((b) => b.customerId === activeCustomer.id),
    [bookings, activeCustomer.id]
  );

  const myNotifications = useMemo(
    () =>
      notifications.filter(
        (n) => (n.role === 'customer' || n.role === 'all') && (!n.userId || n.userId === activeCustomer.id)
      ),
    [notifications, activeCustomer.id]
  );

  const unreadCount = myNotifications.filter((n) => !n.read).length;

  const filteredBookings = useMemo(() => {
    if (historyFilter === 'upcoming') return myBookings.filter((b) => ['pending', 'accepted', 'in_progress'].includes(b.status));
    if (historyFilter === 'completed') return myBookings.filter((b) => b.status === 'completed');
    if (historyFilter === 'cancelled') return myBookings.filter((b) => ['cancelled', 'rejected'].includes(b.status));
    return myBookings;
  }, [myBookings, historyFilter]);

  const filteredDrivers = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return drivers.filter((d) => {
      if (!d.active) return false;
      if (!q) return true;
      return `${d.name} ${d.city} ${d.area} ${d.vehicleTypes.join(' ')}`.toLowerCase().includes(q);
    });
  }, [drivers, searchQ]);

  const totalSpend = myBookings
    .filter((b) => b.status === 'completed')
    .reduce((sum, b) => sum + b.pricing.total, 0);

  const navItems: PortalNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'search', label: 'Find & Book Driver', icon: Search },
    { id: 'bookings', label: 'My Bookings', icon: CalendarClock, badgeCount: myBookings.filter((b) => b.status === 'pending').length },
    { id: 'compare', label: 'Compare Charges', icon: Scale },
    { id: 'notifications', label: 'Notifications', icon: Bell, badgeCount: unreadCount },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile(activeCustomer.id, {
      name: pName,
      phone: pPhone,
      city: pCity,
      address: pAddress,
    });
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bk = myBookings.find((b) => b.id === reviewBookingId);
    if (!bk || !reviewText.trim()) return;
    submitReview({
      driverId: bk.driverId,
      driverName: bk.driverName,
      customerId: activeCustomer.id,
      customerName: activeCustomer.name,
      bookingId: bk.id,
      rating: reviewRating,
      comment: reviewText.trim(),
      tripType: bk.serviceTypeName,
    });
    setReviewBookingId(null);
    setReviewText('');
  };

  return (
    <PortalLayout
      role="customer"
      portalTitle="Customer Portal"
      userName={activeCustomer.name}
      userSubtitle={activeCustomer.city}
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      headerAction={
        <button
          type="button"
          onClick={() => setTab('search')}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap shrink-0"
        >
          Book a Driver
        </button>
      }
    >
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Total Bookings</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">
                {myBookings.length}
              </div>
              <div className="text-xs text-blue-700 mt-1">Your own vehicle trips</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Upcoming / Active</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-blue-700 mt-1">
                {myBookings.filter((b) => ['pending', 'accepted', 'in_progress'].includes(b.status)).length}
              </div>
              <div className="text-xs text-slate-500 mt-1">Confirmed or pending</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Completed Spend</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-emerald-700 mt-1">
                {formatCurrency(totalSpend)}
              </div>
              <div className="text-xs text-slate-500 mt-1">Demo completed trips</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Verified Drivers Near You</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">
                {drivers.filter((d) => d.available && d.verified).length}
              </div>
              <div className="text-xs text-slate-500 mt-1">Ready for dispatch</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display font-semibold text-lg text-slate-900">Recent Bookings</h2>
              <button
                type="button"
                onClick={() => setTab('bookings')}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                View All History
              </button>
            </div>
            {myBookings.length === 0 ? (
              <p className="text-sm text-slate-500">No bookings yet. Find an acting driver to get started.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 pr-4">Booking ID</th>
                      <th className="py-2.5 pr-4">Driver</th>
                      <th className="py-2.5 pr-4">Route</th>
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 text-right">Est. Fare</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myBookings.slice(0, 4).map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-4 font-mono tabular-nums text-xs font-semibold text-slate-900">{b.id}</td>
                        <td className="py-3 pr-4 font-medium text-slate-800">{b.driverName}</td>
                        <td className="py-3 pr-4 text-xs text-slate-600">{b.pickupLocation} → {b.destination}</td>
                        <td className="py-3 pr-4 font-mono tabular-nums text-xs text-slate-600">{formatDateShort(b.travelDate)}</td>
                        <td className="py-3 pr-4 capitalize text-xs font-medium text-blue-700">{b.status.replace('_', ' ')}</td>
                        <td className="py-3 text-right font-mono tabular-nums font-semibold text-slate-900">{formatCurrency(b.pricing.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'search' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search by driver name, city, area, or vehicle type..."
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
              {filteredDrivers.length} drivers available
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredDrivers.map((d) => (
              <DriverCard key={d.id} driver={d} onBook={(drv) => setBookingDriver(drv)} />
            ))}
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(['all', 'upcoming', 'completed', 'cancelled'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setHistoryFilter(f)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  historyFilter === f
                    ? 'bg-blue-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredBookings.map((bk) => (
              <div key={bk.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-slate-900">{bk.id}</span>
                    <span className="text-slate-300">·</span>
                    <span className="capitalize font-semibold text-blue-700">{bk.status.replace('_', ' ')}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-500">{bk.serviceTypeName}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-500">Own {bk.vehicleTypeName}</span>
                  </div>
                  <div className="font-display font-semibold text-lg text-slate-900">
                    {bk.pickupLocation} → {bk.destination}
                  </div>
                  <div className="text-xs text-slate-600">
                    Driver: <span className="font-medium text-slate-900">{bk.driverName}</span> · {formatDateShort(bk.travelDate)} at {bk.travelTime} · ~{bk.distanceKm} km est.
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div className="text-right mr-2">
                    <div className="text-[11px] text-slate-500">Total Fare</div>
                    <div className="font-mono tabular-nums text-lg font-bold text-slate-900">
                      {formatCurrency(bk.pricing.total)}
                    </div>
                  </div>
                  <WhatsAppButton
                    phone={bk.driverPhone}
                    message={`Hello ${bk.driverName}, regarding DriverNet booking ${bk.id} (${bk.pickupLocation} to ${bk.destination}).`}
                    variant="compact"
                    label="WhatsApp"
                  />
                  {['pending', 'accepted'].includes(bk.status) && (
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(bk.id, 'cancelled', activeCustomer.name)}
                      className="px-3 py-2 rounded-lg text-xs font-semibold border border-red-200 text-red-700 hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  )}
                  {bk.status === 'completed' && !bk.ratingSubmitted && (
                    <button
                      type="button"
                      onClick={() => setReviewBookingId(bk.id)}
                      className="px-3 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 inline-flex items-center gap-1"
                    >
                      <Star className="w-3.5 h-3.5" />
                      Leave Review
                    </button>
                  )}
                </div>
              </div>
            ))}
            {filteredBookings.length === 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No bookings found in this category.
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'compare' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto p-6">
          <h2 className="font-display font-bold text-lg text-slate-900 mb-4">
            Compare All Acting Driver Tariffs (Live Synced)
          </h2>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-3 pr-4">Driver</th>
                <th className="py-3 pr-4">Experience</th>
                <th className="py-3 pr-4">Verification</th>
                <th className="py-3 pr-4 text-right">Hourly</th>
                <th className="py-3 pr-4 text-right">4 Hours</th>
                <th className="py-3 pr-4 text-right">Half Day</th>
                <th className="py-3 pr-4 text-right">Full Day</th>
                <th className="py-3 pr-4 text-right">Outstation</th>
                <th className="py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {drivers.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-slate-900">{d.name}</div>
                    <div className="text-xs text-slate-500">{d.city} · {d.rating.toFixed(1)} ★</div>
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-xs">{d.experienceYears} yrs</td>
                  <td className={`py-3 pr-4 text-xs font-medium ${d.verified ? 'text-emerald-700' : 'text-amber-600'}`}>
                    {d.verified ? 'Verified' : 'Pending'}
                  </td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatCurrency(d.pricing.hourlyRate)}</td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatCurrency(d.pricing.fourHoursRate)}</td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatCurrency(d.pricing.halfDayRate)}</td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-blue-700">{formatCurrency(d.pricing.fullDayRate)}</td>
                  <td className="py-3 pr-4 text-right font-mono tabular-nums">{formatCurrency(d.pricing.outstationRatePerDay)}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setBookingDriver(d)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-700 text-white hover:bg-blue-800 whitespace-nowrap"
                    >
                      Book
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-lg text-slate-900">Notifications</h2>
            <button
              type="button"
              onClick={() => markAllNotificationsRead('customer')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Mark all read
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {myNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`py-3.5 flex items-start justify-between gap-4 cursor-pointer ${
                  n.read ? 'opacity-65' : ''
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">{n.title}</div>
                  <div className="text-xs text-slate-600 mt-0.5">{n.message}</div>
                </div>
                {!n.read ? (
                  <span className="text-[11px] font-medium text-blue-700 shrink-0">New</span>
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-slate-300 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-slate-200 p-6 max-w-2xl space-y-4">
          <h2 className="font-display font-semibold text-xl text-slate-900">Customer Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <input value={pName} onChange={(e) => setPName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Mobile Number</label>
              <input value={pPhone} onChange={(e) => setPPhone(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
              <input value={pCity} onChange={(e) => setPCity(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email (Read-Only)</label>
              <input value={activeCustomer.email} disabled className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 bg-slate-50 text-slate-500" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Home Address</label>
              <input value={pAddress} onChange={(e) => setPAddress(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
            </div>
          </div>
          <button type="submit" className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-blue-700 hover:bg-blue-800 text-white">
            Save Profile
          </button>
        </form>
      )}

      {/* Review modal */}
      {reviewBookingId && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form onSubmit={handleReviewSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-md space-y-4">
            <h3 className="font-display font-bold text-lg text-slate-900">Rate Your Acting Driver</h3>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Rating</label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Good</option>
                <option value={2}>2 Stars — Needs Improvement</option>
                <option value={1}>1 Star — Poor</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Write your experience..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReviewBookingId(null)} className="px-4 py-2 rounded-lg text-sm border border-slate-300">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-700 text-white">
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}

      {bookingDriver && (
        <BookingModal driver={bookingDriver} onClose={() => setBookingDriver(null)} />
      )}
    </PortalLayout>
  );
}
