import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  LocateFixed,
  MapPin,
  ShieldCheck,
  Star,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useDriverNet } from '../context/DriverNetContext';
import { GENERATED_IMAGES } from '../data/assets';
import { TESTIMONIALS } from '../data/seedData';
import { DriverCard } from '../components/drivers/DriverCard';
import { VehicleGraphic } from '../components/common/VehicleGraphic';
import { WhatsAppButton } from '../components/common/WhatsAppButton';
import { BookingModal } from '../components/booking/BookingModal';
import { DriverProfile } from '../types/drivernet';

export function HomePage() {
  const { drivers, vehicles, services, websiteContent, bookings } = useDriverNet();
  const navigate = useNavigate();

  const [city, setCity] = useState('Chennai');
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [travelDate, setTravelDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [bookingDriver, setBookingDriver] = useState<DriverProfile | null>(null);

  const activeDrivers = drivers.filter((d) => d.active);
  const featuredDrivers = activeDrivers.slice(0, 6);
  const activeVehicles = vehicles.filter((v) => v.active);
  const activeServices = services.filter((s) => s.active);
  const verifiedCount = activeDrivers.filter((d) => d.verified).length;
  const totalTrips = activeDrivers.reduce((sum, d) => sum + d.completedTrips, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city.trim()) params.set('location', city.trim());
    if (vehicleFilter) params.set('vehicle', vehicleFilter);
    if (serviceFilter) params.set('service', serviceFilter);
    if (travelDate) params.set('date', travelDate);
    navigate(`/drivers?${params.toString()}`);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      () => setCity('Chennai'),
      () => setCity('Chennai')
    );
  };

  return (
    <div className="bg-white">
      {/* Subtle concept strip */}
      <div className="bg-blue-950 text-blue-100 text-xs py-2 px-4 text-center">
        <span>{websiteContent.announcementText}</span>
      </div>

      {/* HERO SECTION — Royal Blue & Deep Navy with Cinematic Photography */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={GENERATED_IMAGES.heroActingDriver}
            alt="Professional acting driver opening the door of a family private SUV"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center animate-hero-zoom opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-blue-950/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 flex flex-col justify-center space-y-6"
            >
              <p className="text-sm font-medium text-cyan-300 tracking-wide">
                {websiteContent.companyTagline} · Acting Driver Network (Not Vehicle Rental)
              </p>

              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.08] max-w-2xl"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)' }}
              >
                {websiteContent.heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                {websiteContent.heroSubheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/drivers"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-lg shadow-blue-900/30"
                >
                  <span>Search Available Drivers</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <WhatsAppButton
                  phone={websiteContent.whatsappNumber}
                  message="Hi DriverNet, I need an acting driver for my own vehicle."
                  label="WhatsApp Dispatch"
                  variant="solid"
                />
                <Link
                  to="/auth?tab=driver-register"
                  className="inline-flex items-center justify-center px-4 py-3 rounded-xl text-sm font-medium text-slate-200 hover:text-white border border-white/25 hover:bg-white/10 transition-colors"
                >
                  Register as Driver
                </Link>
              </div>
            </motion.div>

            {/* Quick Search Card — Glassmorphism */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 flex flex-col justify-end"
            >
              <form
                onSubmit={handleSearch}
                className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
                  <div>
                    <h2 className="font-display font-semibold text-lg text-white">
                      Search Available Drivers
                    </h2>
                    <p className="text-xs text-slate-300">
                      Compare transparent rates for your own vehicle
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-200 mb-1.5">
                    Pickup City / Area
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Chennai, Bengaluru, Coimbatore..."
                      className="w-full pl-10 pr-24 py-2.5 rounded-lg bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium inline-flex items-center gap-1"
                    >
                      <LocateFixed className="w-3 h-3" />
                      GPS
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-200 mb-1.5">
                      Your Vehicle Type
                    </label>
                    <select
                      value={vehicleFilter}
                      onChange={(e) => setVehicleFilter(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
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
                    <label className="block text-xs font-medium text-slate-200 mb-1.5">
                      Travel Date
                    </label>
                    <input
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-200 mb-1.5">
                    Service Category
                  </label>
                  <select
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  >
                    <option value="">Any Acting Driver Service</option>
                    {activeServices.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl text-sm font-semibold bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition-colors"
                >
                  Find Matching Drivers
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* STATS & ACHIEVEMENTS — Full-width row below hero */}
      <section className="bg-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div>
            <div className="font-mono tabular-nums text-3xl sm:text-4xl font-bold">{totalTrips.toLocaleString('en-IN')}+</div>
            <div className="text-sm text-blue-100 mt-1">Completed Safe Trips</div>
          </div>
          <div>
            <div className="font-mono tabular-nums text-3xl sm:text-4xl font-bold">{verifiedCount}/{activeDrivers.length}</div>
            <div className="text-sm text-blue-100 mt-1">Licence-Verified Drivers</div>
          </div>
          <div>
            <div className="font-mono tabular-nums text-3xl sm:text-4xl font-bold">{activeVehicles.length}</div>
            <div className="text-sm text-blue-100 mt-1">Customer Vehicle Categories</div>
          </div>
          <div>
            <div className="font-mono tabular-nums text-3xl sm:text-4xl font-bold">4.86/5</div>
            <div className="text-sm text-blue-100 mt-1">Average Rider Rating · {bookings.length} Active Demos</div>
          </div>
        </div>
      </section>

      {/* HOW DRIVERNET WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-sm font-medium text-blue-700 mb-2">How DriverNet Works</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
              Your own vehicle, driven by a trusted specialist
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            DriverNet never rents cars. Simply select the type of vehicle you already own and hire a verified acting driver on your schedule.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              num: '01.',
              title: 'Choose Your Vehicle & Trip',
              desc: 'Select your own vehicle category — from hatchback and luxury sedan to Tempo Traveller or bike — along with pickup, destination, and service type.',
            },
            {
              num: '02.',
              title: 'Compare Verified Acting Drivers',
              desc: 'Inspect driving licence status, years of experience, spoken languages, ratings, and transparent hourly, half-day, full-day, or outstation charges.',
            },
            {
              num: '03.',
              title: 'Book & Coordinate via WhatsApp',
              desc: 'Review the itemized live fare estimate before confirming. Connect directly with your assigned driver over WhatsApp for seamless doorstep pickup.',
            },
          ].map((step) => (
            <div key={step.num} className="border-t-2 border-blue-700 pt-6">
              <div className="font-mono tabular-nums text-sm font-semibold text-blue-700 mb-3">
                {step.num}
              </div>
              <h3 className="font-display font-semibold text-xl text-slate-900 mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED DRIVERS — Swiper.js Carousel */}
      <section className="bg-slate-50 border-y border-slate-200/80 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-medium text-blue-700 mb-2">Featured Acting Drivers</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
                Top-rated drivers ready for your next trip
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Previous drivers"
                className="drv-prev w-10 h-10 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next drivers"
                className="drv-next w-10 h-10 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-700"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <Link
                to="/drivers"
                className="ml-2 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <Swiper
            modules={[Navigation, Pagination]}
            navigation={{ prevEl: '.drv-prev', nextEl: '.drv-next' }}
            pagination={{ clickable: true }}
            spaceBetween={20}
            slidesPerView={1}
            breakpoints={{
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="drivernet-swiper pb-12"
          >
            {featuredDrivers.map((driver) => (
              <SwiperSlide key={driver.id} className="h-auto">
                <DriverCard driver={driver} onBook={(d) => setBookingDriver(d)} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* VEHICLE CATEGORIES — Customer's Own Vehicle */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm font-medium text-teal-700 mb-2">Vehicle Expertise</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
              Drivers trained for every vehicle you own
            </h2>
          </div>
          <Link
            to="/vehicles"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap"
          >
            <span>Explore All {activeVehicles.length} Categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {activeVehicles.map((vehicle) => {
            const count = activeDrivers.filter((d) => d.vehicleTypes.includes(vehicle.id)).length;
            return (
              <Link
                key={vehicle.id}
                to={`/drivers?vehicle=${vehicle.id}`}
                className="group rounded-2xl border border-slate-200 bg-white hover:border-blue-400 hover:shadow-md transition-all p-3.5 flex flex-col"
              >
                <VehicleGraphic vehicleId={vehicle.id} className="w-full h-24 mb-3" />
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display font-semibold text-base text-slate-900 group-hover:text-blue-700 transition-colors">
                    {vehicle.name}
                  </h3>
                  <span className="font-mono tabular-nums text-xs text-slate-500">
                    {count} {count === 1 ? 'driver' : 'drivers'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                  {vehicle.transmissionNote} · {vehicle.categoryGroup}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* BLACK & METALLIC GOLD SPOTLIGHT — Corporate & Luxury Chauffeurs */}
      <section className="bg-slate-950 text-white py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-amber-400">
                Corporate & Luxury Division
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.75rem] leading-tight text-white">
                Uniformed chauffeurs for executive travel & weddings
              </h2>
              <p className="text-slate-300 leading-relaxed max-w-lg">
                For German sedans, luxury SUVs, boardroom itineraries, and multi-car family weddings, DriverNet assigns senior acting drivers trained in formal etiquette and automatic luxury controls.
              </p>
              <ul className="space-y-3 text-sm text-slate-200">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Full-day & multi-day executive standby packages</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Experienced with Mercedes, BMW, Audi, Volvo & Jaguar</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Transparent GST billing estimate & WhatsApp dispatch</span>
                </li>
              </ul>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/drivers?service=corporate-travel"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors"
                >
                  <span>Browse Executive Drivers</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium border border-slate-700 text-slate-200 hover:bg-slate-900 transition-colors"
                >
                  Explore All Services
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-2xl overflow-hidden border border-amber-500/30 bg-slate-900">
                <img
                  src={GENERATED_IMAGES.serviceCorporate}
                  alt="Uniformed executive acting driver steering a dark luxury sedan at dusk"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES SHOWCASE — Navy & Cyan Gradient Band */}
      <section className="bg-gradient-to-br from-blue-950 via-slate-900 to-cyan-950 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-sm font-medium text-cyan-300 mb-2">Acting Driver Services</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
                Dedicated coverage for every journey
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
            >
              <span>See All {activeServices.length} Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Large Outstation Feature */}
            <Link
              to="/drivers?service=outstation-travel"
              className="lg:col-span-6 group relative rounded-2xl overflow-hidden min-h-[340px] flex flex-col justify-end border border-white/15"
            >
              <img
                src={GENERATED_IMAGES.serviceOutstation}
                alt="Private SUV cruising on a scenic coastal highway for outstation travel"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-transparent" />
              <div className="relative p-7 space-y-2">
                <p className="text-xs font-medium text-cyan-300">Intercity Highways · Multi-Day Savings</p>
                <h3 className="font-display font-bold text-2xl text-white">Outstation & Long-Distance Trips</h3>
                <p className="text-sm text-slate-200 max-w-md">
                  Relax with your family in your own SUV on hill-station getaways, temple circuits, and native visits with transparent daily driver allowance.
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 pt-2">
                  <span>Find Outstation Drivers</span>
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>

            {/* Right Asymmetric Service List */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activeServices
                .filter((s) => !['outstation-travel', 'corporate-travel'].includes(s.id))
                .slice(0, 6)
                .map((service) => (
                  <Link
                    key={service.id}
                    to={`/drivers?service=${service.id}`}
                    className="rounded-2xl bg-white/8 hover:bg-white/14 border border-white/12 p-5 transition-colors flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs text-cyan-300/90 mb-1.5">{service.shortTag}</p>
                      <h3 className="font-display font-semibold text-lg text-white">
                        {service.name}
                      </h3>
                      <p className="text-xs text-slate-300 mt-2 leading-relaxed line-clamp-3">
                        {service.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 mt-4">
                      Book Service <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE DRIVERNET — Asymmetric Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-blue-700 mb-2">Why Choose DriverNet</p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
            Built around safety, clear rates, and real accountability
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100 p-8 flex flex-col justify-between">
            <Wallet className="w-7 h-7 text-blue-700 mb-6" />
            <div>
              <h3 className="font-display font-bold text-2xl text-slate-900">
                Dynamic, transparent pricing before you confirm
              </h3>
              <p className="text-sm text-slate-600 mt-2 max-w-xl leading-relaxed">
                Every driver configures their own hourly, half-day, full-day, and outstation tariffs. Our centralized calculator combines driver rates with platform allowances, night charges, and GST so you never face surprise add-ons.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-teal-900 text-white p-8 flex flex-col justify-between">
            <UserCheck className="w-7 h-7 text-teal-300 mb-6" />
            <div>
              <h3 className="font-display font-semibold text-xl">Licence Verification</h3>
              <p className="text-sm text-teal-100 mt-2 leading-relaxed">
                Every profile displays driving licence type, expiry, vehicle category expertise, and admin verification status upfront.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 text-white p-8 flex flex-col justify-between">
            <Clock className="w-7 h-7 text-amber-400 mb-6" />
            <div>
              <h3 className="font-display font-semibold text-xl">Rapid Emergency & Night Cover</h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Dedicated acting drivers respond quickly for hospital runs, midnight airport drops, and safe after-hours returns.
              </p>
            </div>
          </div>

          <div className="md:col-span-2 rounded-2xl bg-white border border-slate-200 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <ShieldCheck className="w-7 h-7 text-indigo-700 mb-4" />
              <h3 className="font-display font-bold text-2xl text-slate-900">
                One platform for Customers, Drivers & Operations
              </h3>
              <p className="text-sm text-slate-600 mt-2 max-w-lg leading-relaxed">
                Explore all three role portals directly in this demo: book and compare drivers, manage driver pricing and earnings, or configure global platform rules as an administrator.
              </p>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <Link
                to="/customer"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-700 text-white text-center hover:bg-blue-800 whitespace-nowrap"
              >
                Open Customer Portal
              </Link>
              <Link
                to="/driver"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white text-center hover:bg-teal-800 whitespace-nowrap"
              >
                Open Driver Portal
              </Link>
              <Link
                to="/admin"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white text-center hover:bg-slate-800 whitespace-nowrap"
              >
                Open Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS — Swiper Carousel */}
      <section className="bg-slate-50 border-t border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-sm font-medium text-blue-700 mb-2">Customer Testimonials</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
              Trusted by families and executives every day
            </h2>
          </div>

          <Swiper
            modules={[Autoplay, Pagination]}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            spaceBetween={24}
            slidesPerView={1}
            breakpoints={{
              768: { slidesPerView: 2 },
              1280: { slidesPerView: 3 },
            }}
            className="drivernet-swiper pb-12"
          >
            {TESTIMONIALS.map((item) => (
              <SwiperSlide key={item.id} className="h-auto">
                <div className="h-full bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <span className="text-xs font-mono tabular-nums text-blue-700 font-medium">
                        {item.metric}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <div className="font-display font-semibold text-sm text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {item.role} · {item.trip}
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* CONTACT & WHATSAPP CALL TO ACTION */}
      <section className="bg-gradient-to-r from-teal-700 via-blue-700 to-indigo-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
              Need an acting driver today or planning a weekend road trip?
            </h2>
            <p className="text-blue-100 text-sm sm:text-base">
              Speak directly with our dispatch coordinator on WhatsApp or search verified drivers with instant fare estimates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <WhatsAppButton
              phone={websiteContent.whatsappNumber}
              message="Hello DriverNet! I need assistance booking a professional acting driver."
              label="Chat on WhatsApp"
            />
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-white text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Contact Form
            </Link>
          </div>
        </div>
      </section>

      {bookingDriver && (
        <BookingModal
          driver={bookingDriver}
          initialServiceId={serviceFilter || undefined}
          initialVehicleId={vehicleFilter || undefined}
          initialPickup={city || undefined}
          onClose={() => setBookingDriver(null)}
        />
      )}
    </div>
  );
}
