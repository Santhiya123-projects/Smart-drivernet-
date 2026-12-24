import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  Bell,
  CalendarClock,
  Car,
  FileEdit,
  IndianRupee,
  Layers,
  LayoutDashboard,
  RotateCcw,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { PortalLayout, PortalNavItem } from '../components/layout/PortalLayout';
import { useDriverNet } from '../context/DriverNetContext';
import { BookingStatus } from '../types/drivernet';
import { formatCurrency, formatDateShort } from '../utils/format';

const CHART_COLORS = ['#0284c7', '#0d9488', '#1d4ed8', '#f59e0b', '#6366f1'];

const MONTHLY_BOOKINGS = [
  { month: 'Jul', bookings: 112, revenue: 168000 },
  { month: 'Aug', bookings: 138, revenue: 214000 },
  { month: 'Sep', bookings: 129, revenue: 196000 },
  { month: 'Oct', bookings: 164, revenue: 258000 },
  { month: 'Nov', bookings: 188, revenue: 294000 },
  { month: 'Dec', bookings: 216, revenue: 348000 },
];

export function AdminPortal() {
  const {
    drivers,
    customers,
    bookings,
    pricingRules,
    services,
    vehicles,
    reviews,
    notifications,
    websiteContent,
    toggleDriverVerification,
    toggleDriverAvailability,
    updateBookingStatus,
    updatePricingRules,
    toggleServiceActive,
    addService,
    toggleVehicleActive,
    addVehicle,
    toggleReviewApproval,
    updateWebsiteContent,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
  } = useDriverNet();

  const [tab, setTab] = useState('overview');
  const [rulesDraft, setRulesDraft] = useState(pricingRules);
  const [cmsDraft, setCmsDraft] = useState(websiteContent);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceTag, setNewServiceTag] = useState('');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [newVehicleName, setNewVehicleName] = useState('');
  const [newVehicleGroup, setNewVehicleGroup] = useState<'Four Wheeler' | 'Two Wheeler' | 'Commercial / Group'>('Four Wheeler');
  const [bookingFilter, setBookingFilter] = useState<BookingStatus | 'all'>('all');

  const pendingVerifications = drivers.filter((d) => !d.verified).length;
  const unreadNotifs = notifications.filter((n) => (n.role === 'admin' || n.role === 'all') && !n.read).length;

  const grossBookingValue = bookings.reduce((s, b) => s + b.pricing.total, 0);
  const platformRevenue = bookings.reduce((s, b) => s + b.pricing.platformFee, 0);

  const serviceBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    bookings.forEach((b) => {
      counts[b.serviceTypeName] = (counts[b.serviceTypeName] ?? 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [bookings]);

  const filteredBookings =
    bookingFilter === 'all' ? bookings : bookings.filter((b) => b.status === bookingFilter);

  const navItems: PortalNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'drivers', label: 'Drivers & Verification', icon: ShieldCheck, badgeCount: pendingVerifications },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'bookings', label: 'Bookings', icon: CalendarClock },
    { id: 'pricing', label: 'Pricing Engine', icon: IndianRupee },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'vehicles', label: 'Vehicle Categories', icon: Car },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'content', label: 'Website Content', icon: FileEdit },
    { id: 'notifications', label: 'Notifications', icon: Bell, badgeCount: unreadNotifs },
  ];

  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault();
    updatePricingRules(rulesDraft);
  };

  const handleSaveCms = (e: React.FormEvent) => {
    e.preventDefault();
    updateWebsiteContent(cmsDraft);
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;
    addService({
      name: newServiceName.trim(),
      shortTag: newServiceTag.trim() || 'Custom Service',
      description: newServiceDesc.trim() || 'Dedicated acting driver service configured by admin.',
      recommendedPackage: 'four_hours',
      themeVariant: 'royal',
      active: true,
    });
    setNewServiceName('');
    setNewServiceTag('');
    setNewServiceDesc('');
  };

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehicleName.trim()) return;
    addVehicle({
      name: newVehicleName.trim(),
      categoryGroup: newVehicleGroup,
      transmissionNote: 'Manual / Automatic',
      description: 'Customer-owned vehicle category managed by DriverNet admin.',
      popularModels: 'Standard Models',
      active: true,
    });
    setNewVehicleName('');
  };

  return (
    <PortalLayout
      role="admin"
      portalTitle="Admin Portal"
      userName="Operations Console"
      userSubtitle="DriverNet Management"
      navItems={navItems}
      activeTab={tab}
      onSelectTab={setTab}
      headerAction={
        <button
          type="button"
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo
        </button>
      }
    >
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Total Drivers</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">{drivers.length}</div>
              <div className="text-xs text-amber-600 mt-1">{pendingVerifications} awaiting licence verification</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Registered Customers</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">{customers.length}</div>
              <div className="text-xs text-slate-500 mt-1">Active demo profiles</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Gross Demo Booking Value</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-cyan-700 mt-1">{formatCurrency(grossBookingValue)}</div>
              <div className="text-xs text-slate-500 mt-1">{bookings.length} total bookings</div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="text-xs text-slate-500">Platform Fee Share ({pricingRules.platformFeePercent}%)</div>
              <div className="font-mono tabular-nums text-3xl font-bold text-emerald-700 mt-1">{formatCurrency(platformRevenue)}</div>
              <div className="text-xs text-slate-500 mt-1">Driven by live pricing rules</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-display font-semibold text-lg text-slate-900 mb-4">Monthly Booking Volume (Demo)</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MONTHLY_BOOKINGS}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="bookings" fill="#0284c7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-display font-semibold text-lg text-slate-900 mb-4">Bookings by Service</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={serviceBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                      {serviceBreakdown.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'drivers' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
          <h2 className="font-display font-bold text-lg text-slate-900 mb-4">
            Driver Management & Licence Verification
          </h2>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-3 pr-4">Driver</th>
                <th className="py-3 pr-4">Licence No.</th>
                <th className="py-3 pr-4">Hourly / Full Day</th>
                <th className="py-3 pr-4">Availability</th>
                <th className="py-3 pr-4">Verification</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {drivers.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-slate-900">{d.name}</div>
                    <div className="text-xs text-slate-500">{d.area}, {d.city} · {d.experienceYears} yrs exp</div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs">{d.licenceNumber}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-xs">
                    {formatCurrency(d.pricing.hourlyRate)} / {formatCurrency(d.pricing.fullDayRate)}
                  </td>
                  <td className="py-3 pr-4">
                    <button
                      type="button"
                      onClick={() => toggleDriverAvailability(d.id)}
                      className={`text-xs font-medium underline ${d.available ? 'text-emerald-700' : 'text-amber-600'}`}
                    >
                      {d.available ? 'Available' : 'Busy'}
                    </button>
                  </td>
                  <td className={`py-3 pr-4 text-xs font-semibold ${d.verified ? 'text-cyan-700' : 'text-amber-600'}`}>
                    {d.verified ? 'Verified' : 'Pending Review'}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleDriverVerification(d.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                        d.verified
                          ? 'border border-slate-300 text-slate-700 hover:bg-slate-100'
                          : 'bg-cyan-600 hover:bg-cyan-700 text-white'
                      }`}
                    >
                      {d.verified ? 'Revoke' : 'Verify Licence'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'customers' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
          <h2 className="font-display font-bold text-lg text-slate-900 mb-4">Registered Customers ({customers.length})</h2>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Contact</th>
                <th className="py-3 pr-4">City</th>
                <th className="py-3 pr-4">Joined</th>
                <th className="py-3 text-right">Bookings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-4 font-semibold text-slate-900">{c.name}</td>
                  <td className="py-3 pr-4 text-xs text-slate-600">{c.email}<br />{c.phone}</td>
                  <td className="py-3 pr-4 text-xs">{c.city}</td>
                  <td className="py-3 pr-4 font-mono text-xs">{formatDateShort(c.joinedDate)}</td>
                  <td className="py-3 text-right font-mono font-semibold">{c.totalBookings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['all', 'pending', 'accepted', 'completed', 'cancelled', 'rejected'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setBookingFilter(status)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                  bookingFilter === status ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pr-4">ID</th>
                  <th className="py-3 pr-4">Customer / Driver</th>
                  <th className="py-3 pr-4">Service & Vehicle</th>
                  <th className="py-3 pr-4 text-right">Total</th>
                  <th className="py-3 pr-4">Status Override</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold">{b.id}</td>
                    <td className="py-3 pr-4 text-xs">
                      <div className="font-semibold text-slate-900">{b.customerName}</div>
                      <div className="text-slate-500">→ {b.driverName}</div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">{b.serviceTypeName} · Own {b.vehicleTypeName}</td>
                    <td className="py-3 pr-4 text-right font-mono font-semibold">{formatCurrency(b.pricing.total)}</td>
                    <td className="py-3 pr-4">
                      <select
                        value={b.status}
                        onChange={(e) => updateBookingStatus(b.id, e.target.value as BookingStatus, 'Admin')}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'pricing' && (
        <form onSubmit={handleSaveRules} className="bg-white rounded-2xl border border-slate-200 p-6 max-w-4xl space-y-6">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900">
              Centralized Platform Pricing Rules Engine
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              These global rules combine with each driver&apos;s personal tariff to compute live customer quotes across the entire website.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { key: 'platformFeePercent', label: 'Platform Service Fee (%)', step: 0.5 },
              { key: 'taxPercent', label: 'Taxes / GST (%)', step: 0.5 },
              { key: 'emergencyMultiplier', label: 'Emergency Dispatch Multiplier (×)', step: 0.05 },
              { key: 'nightAllowanceBase', label: 'Min Night Allowance (₹)', step: 10 },
              { key: 'driverDailyFoodAllowance', label: 'Driver Daily Allowance (₹)', step: 25 },
              { key: 'outstationPerKmRate', label: 'Outstation Per-KM Charge (₹)', step: 1 },
              { key: 'extraHourPenaltyPercent', label: 'Extra Hour Surcharge (%)', step: 1 },
              { key: 'multiDayDiscountPercent', label: 'Multi-Day Discount (%)', step: 1 },
              { key: 'minOutstationDistanceKm', label: 'Free Base Outstation Dist. (km)', step: 10 },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">{field.label}</label>
                <input
                  type="number"
                  step={field.step}
                  value={rulesDraft[field.key as keyof typeof rulesDraft]}
                  onChange={(e) =>
                    setRulesDraft((prev) => ({
                      ...prev,
                      [field.key]: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 font-mono tabular-nums"
                />
              </div>
            ))}
          </div>

          <button type="submit" className="px-6 py-3 rounded-xl text-sm font-semibold bg-cyan-600 hover:bg-cyan-700 text-white">
            Apply Platform Pricing Rules Globally
          </button>
        </form>
      )}

      {tab === 'services' && (
        <div className="space-y-6">
          <form onSubmit={handleAddService} className="bg-white rounded-2xl border border-slate-200 p-6 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Service Name</label>
              <input value={newServiceName} onChange={(e) => setNewServiceName(e.target.value)} placeholder="e.g., School Pickup" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Short Label</label>
              <input value={newServiceTag} onChange={(e) => setNewServiceTag(e.target.value)} placeholder="Daily Commute" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
              <input value={newServiceDesc} onChange={(e) => setNewServiceDesc(e.target.value)} placeholder="Short description" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800">
              Add Service
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            {services.map((s) => (
              <div key={s.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm text-slate-900">{s.name}</div>
                  <div className="text-xs text-slate-500">{s.shortTag} · {s.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleServiceActive(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                    s.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {s.active ? 'Active' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'vehicles' && (
        <div className="space-y-6">
          <form onSubmit={handleAddVehicle} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-medium text-slate-700 mb-1">Vehicle Category Name</label>
              <input value={newVehicleName} onChange={(e) => setNewVehicleName(e.target.value)} placeholder="e.g., Electric SUV" className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Group</label>
              <select
                value={newVehicleGroup}
                onChange={(e) => setNewVehicleGroup(e.target.value as typeof newVehicleGroup)}
                className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              >
                <option>Four Wheeler</option>
                <option>Two Wheeler</option>
                <option>Commercial / Group</option>
              </select>
            </div>
            <button type="submit" className="px-5 py-2 rounded-lg text-sm font-semibold bg-slate-900 text-white">
              Add Category
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            {vehicles.map((v) => (
              <div key={v.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm text-slate-900">{v.name}</div>
                  <div className="text-xs text-slate-500">{v.categoryGroup} · {v.transmissionNote}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleVehicleActive(v.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    v.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {v.active ? 'Active' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {reviews.map((rev) => (
            <div key={rev.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  {rev.customerName} → {rev.driverName} <span className="text-amber-500 ml-1">{'★'.repeat(rev.rating)}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{rev.comment}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleReviewApproval(rev.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                  rev.approved ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                {rev.approved ? 'Approved' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-display font-semibold text-lg text-slate-900 mb-4">Revenue Trajectory (₹)</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MONTHLY_BOOKINGS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Bar dataKey="revenue" fill="#0d9488" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-display font-semibold text-lg text-slate-900 mb-4">Driver Fleet Verification Ratio</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Verified', value: drivers.filter((d) => d.verified).length },
                      { name: 'Pending', value: drivers.filter((d) => !d.verified).length },
                    ]}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    <Cell fill="#0d9488" />
                    <Cell fill="#f59e0b" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'content' && (
        <form onSubmit={handleSaveCms} className="bg-white rounded-2xl border border-slate-200 p-6 max-w-3xl space-y-4">
          <h2 className="font-display font-bold text-xl text-slate-900">Manage Website Content</h2>
          <p className="text-sm text-slate-500">Updates apply immediately to the public Homepage, Header strip, Contact page, and Footer.</p>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Hero Headline</label>
            <input value={cmsDraft.heroHeadline} onChange={(e) => setCmsDraft({ ...cmsDraft, heroHeadline: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Hero Subheadline</label>
            <textarea rows={3} value={cmsDraft.heroSubheadline} onChange={(e) => setCmsDraft({ ...cmsDraft, heroSubheadline: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Top Announcement Banner</label>
            <input value={cmsDraft.announcementText} onChange={(e) => setCmsDraft({ ...cmsDraft, announcementText: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">WhatsApp Number</label>
              <input value={cmsDraft.whatsappNumber} onChange={(e) => setCmsDraft({ ...cmsDraft, whatsappNumber: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 font-mono" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Support Phone</label>
              <input value={cmsDraft.supportPhone} onChange={(e) => setCmsDraft({ ...cmsDraft, supportPhone: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 font-mono" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Support Email</label>
              <input value={cmsDraft.supportEmail} onChange={(e) => setCmsDraft({ ...cmsDraft, supportEmail: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tagline</label>
              <input value={cmsDraft.companyTagline} onChange={(e) => setCmsDraft({ ...cmsDraft, companyTagline: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
            </div>
          </div>
          <button type="submit" className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-cyan-600 hover:bg-cyan-700 text-white">
            Save Website Content
          </button>
        </form>
      )}

      {tab === 'notifications' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-lg text-slate-900">Admin Alerts</h2>
            <button type="button" onClick={() => markAllNotificationsRead('admin')} className="text-xs font-semibold text-cyan-700 hover:underline">
              Mark all read
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {notifications.map((n) => (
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
