import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AppNotification,
  AuthSession,
  Booking,
  BookingStatus,
  CustomerProfile,
  DriverPricing,
  DriverProfile,
  PlatformPricingRules,
  PricingCalculationInput,
  Review,
  ServiceCategory,
  ToastItem,
  UserRole,
  VehicleCategory,
  WebsiteContent,
} from '../types/drivernet';
import {
  DEFAULT_PRICING_RULES,
  DEFAULT_WEBSITE_CONTENT,
  SEED_BOOKINGS,
  SEED_CUSTOMERS,
  SEED_DRIVERS,
  SEED_NOTIFICATIONS,
  SEED_REVIEWS,
  SEED_SERVICES,
  SEED_VEHICLE_CATEGORIES,
} from '../data/seedData';
import { calculateBookingPrice } from '../utils/pricing';
import { generateId } from '../utils/format';

const STORAGE_KEY = 'drivernet_state_v1';

interface PersistedState {
  drivers: DriverProfile[];
  customers: CustomerProfile[];
  bookings: Booking[];
  pricingRules: PlatformPricingRules;
  services: ServiceCategory[];
  vehicles: VehicleCategory[];
  reviews: Review[];
  notifications: AppNotification[];
  websiteContent: WebsiteContent;
  session: AuthSession | null;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        drivers: parsed.drivers?.length ? parsed.drivers : SEED_DRIVERS,
        customers: parsed.customers?.length ? parsed.customers : SEED_CUSTOMERS,
        bookings: parsed.bookings ?? SEED_BOOKINGS,
        pricingRules: { ...DEFAULT_PRICING_RULES, ...(parsed.pricingRules ?? {}) },
        services: parsed.services?.length ? parsed.services : SEED_SERVICES,
        vehicles: parsed.vehicles?.length ? parsed.vehicles : SEED_VEHICLE_CATEGORIES,
        reviews: parsed.reviews ?? SEED_REVIEWS,
        notifications: parsed.notifications ?? SEED_NOTIFICATIONS,
        websiteContent: { ...DEFAULT_WEBSITE_CONTENT, ...(parsed.websiteContent ?? {}) },
        session: parsed.session ?? null,
      };
    }
  } catch {
    // Fallback to seed data if storage is unavailable
  }
  return {
    drivers: SEED_DRIVERS,
    customers: SEED_CUSTOMERS,
    bookings: SEED_BOOKINGS,
    pricingRules: DEFAULT_PRICING_RULES,
    services: SEED_SERVICES,
    vehicles: SEED_VEHICLE_CATEGORIES,
    reviews: SEED_REVIEWS,
    notifications: SEED_NOTIFICATIONS,
    websiteContent: DEFAULT_WEBSITE_CONTENT,
    session: null,
  };
}

interface DriverNetContextValue extends PersistedState {
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, description?: string, tone?: ToastItem['tone']) => void;
  loginAsDemo: (role: UserRole, userId?: string) => void;
  registerCustomer: (data: { name: string; email: string; phone: string; city: string; address: string; preferredVehicle: string }) => CustomerProfile;
  registerDriver: (data: {
    name: string;
    email: string;
    phone: string;
    city: string;
    area: string;
    experienceYears: number;
    licenceNumber: string;
    licenceType: string;
    languages: string[];
    vehicleTypes: string[];
    pricing: DriverPricing;
  }) => DriverProfile;
  logout: () => void;
  updatePricingRules: (rules: PlatformPricingRules) => void;
  updateDriverPricing: (driverId: string, pricing: DriverPricing) => void;
  updateDriverProfile: (driverId: string, patch: Partial<DriverProfile>) => void;
  toggleDriverAvailability: (driverId: string) => void;
  toggleDriverVerification: (driverId: string) => void;
  createBooking: (bookingInput: Omit<Booking, 'id' | 'createdAt' | 'status' | 'pricing'> & { pricingInput: Omit<PricingCalculationInput, 'rules'> }) => Booking;
  updateBookingStatus: (bookingId: string, status: BookingStatus, actor?: string) => void;
  submitReview: (reviewInput: Omit<Review, 'id' | 'createdAt' | 'approved'>) => void;
  toggleReviewApproval: (reviewId: string) => void;
  toggleServiceActive: (serviceId: string) => void;
  addService: (service: Omit<ServiceCategory, 'id'>) => void;
  toggleVehicleActive: (vehicleId: string) => void;
  addVehicle: (vehicle: Omit<VehicleCategory, 'id'>) => void;
  updateWebsiteContent: (patch: Partial<WebsiteContent>) => void;
  updateCustomerProfile: (customerId: string, patch: Partial<CustomerProfile>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (role: UserRole) => void;
  resetDemoData: () => void;
  estimatePrice: (driverPricing: DriverPricing, partial: Omit<PricingCalculationInput, 'driverPricing' | 'rules'>) => ReturnType<typeof calculateBookingPrice>;
}

const DriverNetContext = createContext<DriverNetContextValue | null>(null);

export function DriverNetProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsing contexts
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastItem['tone'] = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const estimatePrice = useCallback(
    (driverPricing: DriverPricing, partial: Omit<PricingCalculationInput, 'driverPricing' | 'rules'>) => {
      return calculateBookingPrice({
        ...partial,
        driverPricing,
        rules: state.pricingRules,
      });
    },
    [state.pricingRules]
  );

  const loginAsDemo = useCallback(
    (role: UserRole, userId?: string) => {
      if (role === 'admin') {
        setState((prev) => ({
          ...prev,
          session: {
            role: 'admin',
            userId: 'admin-1',
            name: 'Operations Admin',
            email: 'admin@drivernet.in',
          },
        }));
        pushToast('Signed in to Admin Portal', 'Full demo controls and pricing engine unlocked.', 'info');
        return;
      }
      if (role === 'driver') {
        const drv = state.drivers.find((d) => d.id === userId) ?? state.drivers[0];
        setState((prev) => ({
          ...prev,
          session: { role: 'driver', userId: drv.id, name: drv.name, email: drv.email },
        }));
        pushToast(`Welcome back, ${drv.name}`, 'Driver Portal ready.', 'success');
        return;
      }
      const cust = state.customers.find((c) => c.id === userId) ?? state.customers[0];
      setState((prev) => ({
        ...prev,
        session: { role: 'customer', userId: cust.id, name: cust.name, email: cust.email },
      }));
      pushToast(`Welcome back, ${cust.name}`, 'Customer Portal ready.', 'success');
    },
    [pushToast, state.customers, state.drivers]
  );

  const registerCustomer = useCallback(
    (data: { name: string; email: string; phone: string; city: string; address: string; preferredVehicle: string }) => {
      const newCustomer: CustomerProfile = {
        id: generateId('cust'),
        name: data.name.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        city: data.city.trim(),
        address: data.address.trim(),
        preferredVehicle: data.preferredVehicle,
        joinedDate: new Date().toISOString().slice(0, 10),
        totalBookings: 0,
        active: true,
      };
      setState((prev) => ({
        ...prev,
        customers: [newCustomer, ...prev.customers],
        session: {
          role: 'customer',
          userId: newCustomer.id,
          name: newCustomer.name,
          email: newCustomer.email,
        },
        notifications: [
          {
            id: generateId('ntf'),
            role: 'admin',
            title: 'New customer registered',
            message: `${newCustomer.name} joined from ${newCustomer.city}.`,
            timestamp: new Date().toISOString(),
            read: false,
            type: 'system',
          },
          ...prev.notifications,
        ],
      }));
      pushToast('Customer account created', 'Stored locally for this interactive demo.', 'success');
      return newCustomer;
    },
    [pushToast]
  );

  const registerDriver = useCallback(
    (data: {
      name: string;
      email: string;
      phone: string;
      city: string;
      area: string;
      experienceYears: number;
      licenceNumber: string;
      licenceType: string;
      languages: string[];
      vehicleTypes: string[];
      pricing: DriverPricing;
    }) => {
      const initials = data.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');
      const newDriver: DriverProfile = {
        id: generateId('drv'),
        name: data.name.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        whatsapp: data.phone.replace(/[^\d]/g, ''),
        city: data.city.trim(),
        area: data.area.trim(),
        lat: 13.06,
        lng: 80.24,
        experienceYears: Math.max(1, data.experienceYears),
        licenceNumber: data.licenceNumber.trim().toUpperCase(),
        licenceExpiry: '2035-12-31',
        licenceType: data.licenceType || 'LMV',
        verified: false,
        available: true,
        rating: 5.0,
        totalReviews: 0,
        completedTrips: 0,
        languages: data.languages.length ? data.languages : ['English'],
        vehicleTypes: data.vehicleTypes.length ? data.vehicleTypes : ['car', 'hatchback', 'sedan'],
        serviceTypes: ['personal-travel', 'family-travel', 'outstation-travel', 'airport-transfers'],
        bio: `Professional acting driver based in ${data.area}, ${data.city} with ${data.experienceYears} years of hands-on experience.`,
        avatarGradient: 'from-teal-600 to-blue-900',
        initials: initials || 'DN',
        pricing: data.pricing,
        joinedDate: new Date().toISOString().slice(0, 10),
        responseTimeMinutes: 10,
        gender: 'Male',
        badgeText: 'Verification Pending',
        active: true,
      };
      setState((prev) => ({
        ...prev,
        drivers: [newDriver, ...prev.drivers],
        session: {
          role: 'driver',
          userId: newDriver.id,
          name: newDriver.name,
          email: newDriver.email,
        },
        notifications: [
          {
            id: generateId('ntf'),
            role: 'admin',
            title: 'New driver awaiting verification',
            message: `${newDriver.name} submitted licence ${newDriver.licenceNumber}.`,
            timestamp: new Date().toISOString(),
            read: false,
            type: 'verification',
          },
          ...prev.notifications,
        ],
      }));
      pushToast('Driver profile registered', 'Your profile is now searchable and pending admin verification.', 'success');
      return newDriver;
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, session: null }));
    pushToast('Signed out', 'You can switch portals anytime.', 'info');
  }, [pushToast]);

  const updatePricingRules = useCallback(
    (rules: PlatformPricingRules) => {
      setState((prev) => ({
        ...prev,
        pricingRules: rules,
        notifications: [
          {
            id: generateId('ntf'),
            role: 'all',
            title: 'Platform pricing rules updated',
            message: `Platform fee is now ${rules.platformFeePercent}% and GST is ${rules.taxPercent}%. All booking estimates updated.`,
            timestamp: new Date().toISOString(),
            read: false,
            type: 'pricing',
          },
          ...prev.notifications,
        ],
      }));
      pushToast('Pricing rules saved', 'Customer booking estimates now reflect the new rules.', 'success');
    },
    [pushToast]
  );

  const updateDriverPricing = useCallback(
    (driverId: string, pricing: DriverPricing) => {
      setState((prev) => ({
        ...prev,
        drivers: prev.drivers.map((d) => (d.id === driverId ? { ...d, pricing } : d)),
      }));
      pushToast('Service rates updated', 'Customers now see your updated fare estimates immediately.', 'success');
    },
    [pushToast]
  );

  const updateDriverProfile = useCallback(
    (driverId: string, patch: Partial<DriverProfile>) => {
      setState((prev) => ({
        ...prev,
        drivers: prev.drivers.map((d) => (d.id === driverId ? { ...d, ...patch } : d)),
      }));
      pushToast('Driver profile updated', 'Changes saved to LocalStorage.', 'success');
    },
    [pushToast]
  );

  const toggleDriverAvailability = useCallback(
    (driverId: string) => {
      setState((prev) => {
        const target = prev.drivers.find((d) => d.id === driverId);
        const nextAvail = target ? !target.available : true;
        pushToast(
          nextAvail ? 'Status set to Available' : 'Status set to Busy / Offline',
          target ? `${target.name} availability updated.` : undefined,
          'info'
        );
        return {
          ...prev,
          drivers: prev.drivers.map((d) => (d.id === driverId ? { ...d, available: nextAvail } : d)),
        };
      });
    },
    [pushToast]
  );

  const toggleDriverVerification = useCallback(
    (driverId: string) => {
      setState((prev) => {
        const target = prev.drivers.find((d) => d.id === driverId);
        const nextVerified = target ? !target.verified : true;
        pushToast(
          nextVerified ? 'Licence verified' : 'Verification revoked',
          target ? `${target.name} status updated.` : undefined,
          nextVerified ? 'success' : 'warning'
        );
        return {
          ...prev,
          drivers: prev.drivers.map((d) =>
            d.id === driverId
              ? {
                  ...d,
                  verified: nextVerified,
                  badgeText: nextVerified ? (d.badgeText === 'Verification Pending' ? 'Verified Acting Driver' : d.badgeText) : 'Verification Pending',
                }
              : d
          ),
          notifications: target
            ? [
                {
                  id: generateId('ntf'),
                  role: 'driver',
                  userId: target.id,
                  title: nextVerified ? 'Driving licence verified' : 'Verification under review',
                  message: nextVerified
                    ? 'Your verified badge is now displayed to all DriverNet customers.'
                    : 'Admin placed your verification back under review.',
                  timestamp: new Date().toISOString(),
                  read: false,
                  type: 'verification',
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
      });
    },
    [pushToast]
  );

  const createBooking = useCallback(
    (
      bookingInput: Omit<Booking, 'id' | 'createdAt' | 'status' | 'pricing'> & {
        pricingInput: Omit<PricingCalculationInput, 'rules'>;
      }
    ) => {
      const { pricingInput, ...rest } = bookingInput;
      const pricing = calculateBookingPrice({
        ...pricingInput,
        rules: state.pricingRules,
      });
      const newBooking: Booking = {
        ...rest,
        id: `DN-${Math.floor(1000 + Math.random() * 8999)}`,
        status: 'pending',
        pricing,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        customers: prev.customers.map((c) =>
          c.id === newBooking.customerId ? { ...c, totalBookings: c.totalBookings + 1 } : c
        ),
        notifications: [
          {
            id: generateId('ntf'),
            role: 'driver',
            userId: newBooking.driverId,
            title: 'New booking request received',
            message: `${newBooking.customerName} requested ${newBooking.serviceTypeName} (${newBooking.id}).`,
            timestamp: new Date().toISOString(),
            read: false,
            type: 'booking',
          },
          {
            id: generateId('ntf'),
            role: 'customer',
            userId: newBooking.customerId,
            title: 'Booking request submitted',
            message: `Booking ${newBooking.id} sent to ${newBooking.driverName}. Estimated fare: ₹${pricing.total.toLocaleString('en-IN')}.`,
            timestamp: new Date().toISOString(),
            read: false,
            type: 'booking',
          },
          ...prev.notifications,
        ],
      }));
      pushToast(`Booking ${newBooking.id} created`, `Demo booking saved with ${newBooking.driverName}.`, 'success');
      return newBooking;
    },
    [pushToast, state.pricingRules]
  );

  const updateBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus, actor?: string) => {
      setState((prev) => {
        const target = prev.bookings.find((b) => b.id === bookingId);
        if (!target) return prev;
        const drivers =
          status === 'completed' && target.status !== 'completed'
            ? prev.drivers.map((d) =>
                d.id === target.driverId ? { ...d, completedTrips: d.completedTrips + 1 } : d
              )
            : prev.drivers;
        return {
          ...prev,
          drivers,
          bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status } : b)),
          notifications: [
            {
              id: generateId('ntf'),
              role: 'all',
              title: `Booking ${bookingId} ${status.replace('_', ' ')}`,
              message: `${actor ? actor + ' updated' : 'Updated'} ${target.customerName} · ${target.driverName}.`,
              timestamp: new Date().toISOString(),
              read: false,
              type: 'booking',
            },
            ...prev.notifications,
          ],
        };
      });
      pushToast(`Booking ${bookingId} updated`, `Status changed to ${status.replace('_', ' ')}.`, status === 'cancelled' || status === 'rejected' ? 'warning' : 'success');
    },
    [pushToast]
  );

  const submitReview = useCallback(
    (reviewInput: Omit<Review, 'id' | 'createdAt' | 'approved'>) => {
      const newReview: Review = {
        ...reviewInput,
        id: generateId('rev'),
        createdAt: new Date().toISOString().slice(0, 10),
        approved: true,
      };
      setState((prev) => {
        const allReviews = [newReview, ...prev.reviews];
        const driverReviews = allReviews.filter((r) => r.driverId === newReview.driverId && r.approved);
        const avg =
          driverReviews.length > 0
            ? Number((driverReviews.reduce((s, r) => s + r.rating, 0) / driverReviews.length).toFixed(2))
            : 5;
        return {
          ...prev,
          reviews: allReviews,
          drivers: prev.drivers.map((d) =>
            d.id === newReview.driverId
              ? { ...d, rating: avg, totalReviews: d.totalReviews + 1 }
              : d
          ),
          bookings: newReview.bookingId
            ? prev.bookings.map((b) =>
                b.id === newReview.bookingId ? { ...b, ratingSubmitted: true } : b
              )
            : prev.bookings,
        };
      });
      pushToast('Thank you for your feedback', 'Review added and driver rating recalculated.', 'success');
    },
    [pushToast]
  );

  const toggleReviewApproval = useCallback((reviewId: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === reviewId ? { ...r, approved: !r.approved } : r)),
    }));
  }, []);

  const toggleServiceActive = useCallback((serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === serviceId ? { ...s, active: !s.active } : s)),
    }));
  }, []);

  const addService = useCallback(
    (service: Omit<ServiceCategory, 'id'>) => {
      const id = service.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      setState((prev) => ({ ...prev, services: [...prev.services, { ...service, id }] }));
      pushToast('Service category added', service.name, 'success');
    },
    [pushToast]
  );

  const toggleVehicleActive = useCallback((vehicleId: string) => {
    setState((prev) => ({
      ...prev,
      vehicles: prev.vehicles.map((v) => (v.id === vehicleId ? { ...v, active: !v.active } : v)),
    }));
  }, []);

  const addVehicle = useCallback(
    (vehicle: Omit<VehicleCategory, 'id'>) => {
      const id = vehicle.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      setState((prev) => ({ ...prev, vehicles: [...prev.vehicles, { ...vehicle, id }] }));
      pushToast('Vehicle category added', vehicle.name, 'success');
    },
    [pushToast]
  );

  const updateWebsiteContent = useCallback(
    (patch: Partial<WebsiteContent>) => {
      setState((prev) => ({ ...prev, websiteContent: { ...prev.websiteContent, ...patch } }));
      pushToast('Website content saved', 'Changes reflect immediately across the site.', 'success');
    },
    [pushToast]
  );

  const updateCustomerProfile = useCallback(
    (customerId: string, patch: Partial<CustomerProfile>) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === customerId ? { ...c, ...patch } : c)),
      }));
      pushToast('Profile saved', 'Customer preferences updated.', 'success');
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback((role: UserRole) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.role === role || n.role === 'all' ? { ...n, read: true } : n
      ),
    }));
    pushToast('Notifications cleared', 'All items marked as read.', 'info');
  }, [pushToast]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      drivers: SEED_DRIVERS,
      customers: SEED_CUSTOMERS,
      bookings: SEED_BOOKINGS,
      pricingRules: DEFAULT_PRICING_RULES,
      services: SEED_SERVICES,
      vehicles: SEED_VEHICLE_CATEGORIES,
      reviews: SEED_REVIEWS,
      notifications: SEED_NOTIFICATIONS,
      websiteContent: DEFAULT_WEBSITE_CONTENT,
      session: null,
    });
    pushToast('Demo data restored', 'LocalStorage reset to default sample records.', 'info');
  }, [pushToast]);

  return (
    <DriverNetContext.Provider
      value={{
        ...state,
        toasts,
        dismissToast,
        pushToast,
        loginAsDemo,
        registerCustomer,
        registerDriver,
        logout,
        updatePricingRules,
        updateDriverPricing,
        updateDriverProfile,
        toggleDriverAvailability,
        toggleDriverVerification,
        createBooking,
        updateBookingStatus,
        submitReview,
        toggleReviewApproval,
        toggleServiceActive,
        addService,
        toggleVehicleActive,
        addVehicle,
        updateWebsiteContent,
        updateCustomerProfile,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
        estimatePrice,
      }}
    >
      {children}
    </DriverNetContext.Provider>
  );
}

export function useDriverNet() {
  const ctx = useContext(DriverNetContext);
  if (!ctx) throw new Error('useDriverNet must be used within DriverNetProvider');
  return ctx;
}
