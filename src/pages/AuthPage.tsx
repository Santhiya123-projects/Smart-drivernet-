import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Car, ShieldCheck, UserCheck } from 'lucide-react';
import { useDriverNet } from '../context/DriverNetContext';

type AuthTab = 'customer-login' | 'customer-register' | 'driver-login' | 'driver-register' | 'admin-login';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as AuthTab) || 'customer-login';
  const [tab, setTab] = useState<AuthTab>(initialTab);
  const { drivers, customers, vehicles, loginAsDemo, registerCustomer, registerDriver } = useDriverNet();
  const navigate = useNavigate();

  // Customer registration
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cCity, setCCity] = useState('Chennai');
  const [cAddress, setCAddress] = useState('');
  const [cVehicle, setCVehicle] = useState('sedan');

  // Driver registration
  const [dName, setDName] = useState('');
  const [dEmail, setDEmail] = useState('');
  const [dPhone, setDPhone] = useState('');
  const [dCity, setDCity] = useState('Chennai');
  const [dArea, setDArea] = useState('');
  const [dExp, setDExp] = useState(5);
  const [dLicence, setDLicence] = useState('');
  const [dLicenceType, setDLicenceType] = useState('LMV + Commercial Badge');
  const [dLanguages, setDLanguages] = useState('English, Tamil');
  const [dVehicles, setDVehicles] = useState<string[]>(['car', 'hatchback', 'sedan', 'suv']);
  const [dHourly, setDHourly] = useState(210);
  const [dHalfDay, setDHalfDay] = useState(900);
  const [dFullDay, setDFullDay] = useState(1450);
  const [dOutstation, setDOutstation] = useState(1900);

  const [selectedDriverId, setSelectedDriverId] = useState(drivers[0]?.id ?? '');
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id ?? '');
  const [formError, setFormError] = useState('');

  const handleCustomerRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cEmail.trim() || cPhone.trim().length < 8) {
      setFormError('Please fill name, email, and valid phone number.');
      return;
    }
    setFormError('');
    registerCustomer({
      name: cName,
      email: cEmail,
      phone: cPhone,
      city: cCity,
      address: cAddress,
      preferredVehicle: cVehicle,
    });
    navigate('/customer');
  };

  const handleDriverRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dName.trim() || !dEmail.trim() || !dLicence.trim()) {
      setFormError('Please enter your name, email, and driving licence number.');
      return;
    }
    setFormError('');
    registerDriver({
      name: dName,
      email: dEmail,
      phone: dPhone || '+91 98400 12345',
      city: dCity,
      area: dArea || 'Central',
      experienceYears: dExp,
      licenceNumber: dLicence,
      licenceType: dLicenceType,
      languages: dLanguages.split(',').map((l) => l.trim()).filter(Boolean),
      vehicleTypes: dVehicles,
      pricing: {
        hourlyRate: dHourly,
        twoHoursRate: Math.round(dHourly * 1.85),
        fourHoursRate: Math.round(dHourly * 3.3),
        halfDayRate: dHalfDay,
        fullDayRate: dFullDay,
        outstationRatePerDay: dOutstation,
        nightDrivingAllowance: 260,
        extraHourRate: Math.max(150, dHourly - 20),
      },
    });
    navigate('/driver');
  };

  const toggleDriverVehicle = (id: string) => {
    setDVehicles((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-sm font-medium text-blue-700">Interactive Frontend Portals</p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
            Sign in or register on DriverNet
          </h1>
          <p className="text-sm text-slate-600">
            Explore the Customer, Driver, and Admin portals directly using browser LocalStorage demo accounts — no backend credentials required.
          </p>
        </div>

        {/* Role quick-launch cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setTab('customer-login')}
            className={`text-left rounded-2xl border p-5 transition-all ${
              tab.startsWith('customer')
                ? 'bg-blue-950 text-white border-blue-900 shadow-lg'
                : 'bg-white text-slate-900 border-slate-200 hover:border-blue-300'
            }`}
          >
            <Car className={`w-6 h-6 mb-3 ${tab.startsWith('customer') ? 'text-cyan-300' : 'text-blue-700'}`} />
            <div className="font-display font-bold text-lg">Customer Portal</div>
            <div className={`text-xs mt-1 ${tab.startsWith('customer') ? 'text-blue-200' : 'text-slate-500'}`}>
              Search drivers, compare rates, book & track history
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTab('driver-login')}
            className={`text-left rounded-2xl border p-5 transition-all ${
              tab.startsWith('driver')
                ? 'bg-teal-950 text-white border-teal-900 shadow-lg'
                : 'bg-white text-slate-900 border-slate-200 hover:border-teal-300'
            }`}
          >
            <UserCheck className={`w-6 h-6 mb-3 ${tab.startsWith('driver') ? 'text-amber-300' : 'text-teal-700'}`} />
            <div className="font-display font-bold text-lg">Driver Portal</div>
            <div className={`text-xs mt-1 ${tab.startsWith('driver') ? 'text-teal-200' : 'text-slate-500'}`}>
              Accept bookings, manage rates, earnings & availability
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTab('admin-login')}
            className={`text-left rounded-2xl border p-5 transition-all ${
              tab === 'admin-login'
                ? 'bg-slate-950 text-white border-slate-800 shadow-lg'
                : 'bg-white text-slate-900 border-slate-200 hover:border-slate-400'
            }`}
          >
            <ShieldCheck className={`w-6 h-6 mb-3 ${tab === 'admin-login' ? 'text-amber-400' : 'text-slate-800'}`} />
            <div className="font-display font-bold text-lg">Admin Portal</div>
            <div className={`text-xs mt-1 ${tab === 'admin-login' ? 'text-slate-300' : 'text-slate-500'}`}>
              Verify licences, pricing rules, analytics & CMS
            </div>
          </button>
        </div>

        {/* Forms panel */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          {formError && (
            <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {formError}
            </div>
          )}

          {tab === 'customer-login' && (
            <div className="space-y-5 max-w-lg mx-auto">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <h2 className="font-display font-bold text-xl text-slate-900">Customer Login (Demo)</h2>
                <button
                  type="button"
                  onClick={() => setTab('customer-register')}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  New customer? Register
                </button>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Select Demo Customer Profile</label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.city} ({c.email})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  loginAsDemo('customer', selectedCustomerId);
                  navigate('/customer');
                }}
                className="w-full py-3 rounded-xl text-sm font-semibold bg-blue-700 hover:bg-blue-800 text-white"
              >
                Enter Customer Dashboard
              </button>
            </div>
          )}

          {tab === 'customer-register' && (
            <form onSubmit={handleCustomerRegister} className="space-y-4 max-w-2xl mx-auto">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <h2 className="font-display font-bold text-xl text-slate-900">Customer Registration</h2>
                <button
                  type="button"
                  onClick={() => setTab('customer-login')}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Already registered? Login
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                  <input value={cName} onChange={(e) => setCName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                  <input type="email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                  <input value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="+91 98400 00000" className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
                  <input value={cCity} onChange={(e) => setCCity(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Address</label>
                  <input value={cAddress} onChange={(e) => setCAddress(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Your Primary Vehicle Type</label>
                  <select value={cVehicle} onChange={(e) => setCVehicle(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white">
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full py-3 rounded-xl text-sm font-semibold bg-blue-700 hover:bg-blue-800 text-white">
                Create Customer Account
              </button>
            </form>
          )}

          {tab === 'driver-login' && (
            <div className="space-y-5 max-w-lg mx-auto">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <h2 className="font-display font-bold text-xl text-slate-900">Driver Partner Login (Demo)</h2>
                <button
                  type="button"
                  onClick={() => setTab('driver-register')}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  Join as a driver
                </button>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Select Demo Driver Profile</label>
                <select
                  value={selectedDriverId}
                  onChange={(e) => setSelectedDriverId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} — {d.city} ({d.verified ? 'Verified' : 'Pending'})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  loginAsDemo('driver', selectedDriverId);
                  navigate('/driver');
                }}
                className="w-full py-3 rounded-xl text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white"
              >
                Enter Driver Dashboard
              </button>
            </div>
          )}

          {tab === 'driver-register' && (
            <form onSubmit={handleDriverRegister} className="space-y-5 max-w-3xl mx-auto">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <h2 className="font-display font-bold text-xl text-slate-900">Acting Driver Registration</h2>
                <button
                  type="button"
                  onClick={() => setTab('driver-login')}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  Already registered? Login
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                  <input value={dName} onChange={(e) => setDName(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                  <input type="email" value={dEmail} onChange={(e) => setDEmail(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone / WhatsApp</label>
                  <input value={dPhone} onChange={(e) => setDPhone(e.target.value)} placeholder="+91 98400 00000" className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Experience (Years)</label>
                  <input type="number" min={1} max={40} value={dExp} onChange={(e) => setDExp(Number(e.target.value))} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
                  <input value={dCity} onChange={(e) => setDCity(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Area / Locality</label>
                  <input value={dArea} onChange={(e) => setDArea(e.target.value)} placeholder="e.g., Velachery" className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Driving Licence Number</label>
                  <input value={dLicence} onChange={(e) => setDLicence(e.target.value)} placeholder="TN01 2018 0012345" className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 font-mono uppercase" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Licence Class</label>
                  <input value={dLicenceType} onChange={(e) => setDLicenceType(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Languages Known (comma-separated)</label>
                  <input value={dLanguages} onChange={(e) => setDLanguages(e.target.value)} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-2">Vehicle Types You Can Drive</label>
                <div className="flex flex-wrap gap-2">
                  {vehicles.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => toggleDriverVehicle(v.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        dVehicles.includes(v.id)
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {v.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Hourly (₹)</label>
                  <input type="number" value={dHourly} onChange={(e) => setDHourly(Number(e.target.value))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Half Day (₹)</label>
                  <input type="number" value={dHalfDay} onChange={(e) => setDHalfDay(Number(e.target.value))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Full Day (₹)</label>
                  <input type="number" value={dFullDay} onChange={(e) => setDFullDay(Number(e.target.value))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Outstation/Day (₹)</label>
                  <input type="number" value={dOutstation} onChange={(e) => setDOutstation(Number(e.target.value))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 font-mono" />
                </div>
              </div>

              <button type="submit" className="w-full py-3 rounded-xl text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white">
                Register Driver Profile
              </button>
            </form>
          )}

          {tab === 'admin-login' && (
            <div className="space-y-5 max-w-lg mx-auto text-center">
              <h2 className="font-display font-bold text-xl text-slate-900">Operations Admin Portal (Demo)</h2>
              <p className="text-sm text-slate-600">
                Manage driver licence verification, platform pricing rules, service & vehicle categories, reviews, analytics, and homepage content.
              </p>
              <button
                type="button"
                onClick={() => {
                  loginAsDemo('admin');
                  navigate('/admin');
                }}
                className="w-full py-3 rounded-xl text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white"
              >
                Enter Admin Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
