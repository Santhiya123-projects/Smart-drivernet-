export type UserRole = 'customer' | 'driver' | 'admin';

export type BookingPackageType =
  | 'per_hour'
  | 'two_hours'
  | 'four_hours'
  | 'half_day'
  | 'full_day'
  | 'outstation'
  | 'multiple_days'
  | 'night_driving'
  | 'emergency';

export type BookingStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'rejected' | 'cancelled';

export interface DriverPricing {
  hourlyRate: number;
  twoHoursRate: number;
  fourHoursRate: number;
  halfDayRate: number;
  fullDayRate: number;
  outstationRatePerDay: number;
  nightDrivingAllowance: number;
  extraHourRate: number;
}

export interface DriverProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  city: string;
  area: string;
  lat: number;
  lng: number;
  experienceYears: number;
  licenceNumber: string;
  licenceExpiry: string;
  licenceType: string;
  verified: boolean;
  available: boolean;
  rating: number;
  totalReviews: number;
  completedTrips: number;
  languages: string[];
  vehicleTypes: string[];
  serviceTypes: string[];
  bio: string;
  photoUrl?: string;
  avatarGradient: string;
  initials: string;
  pricing: DriverPricing;
  joinedDate: string;
  responseTimeMinutes: number;
  gender: 'Male' | 'Female' | 'Other';
  badgeText: string;
  active: boolean;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  preferredVehicle: string;
  joinedDate: string;
  totalBookings: number;
  active: boolean;
}

export interface PlatformPricingRules {
  platformFeePercent: number;
  taxPercent: number;
  emergencyMultiplier: number;
  nightAllowanceBase: number;
  driverDailyFoodAllowance: number;
  outstationPerKmRate: number;
  extraHourPenaltyPercent: number;
  multiDayDiscountPercent: number;
  minOutstationDistanceKm: number;
  freeCancellationHours: number;
}

export interface PricingCalculationInput {
  driverPricing: DriverPricing;
  rules: PlatformPricingRules;
  packageType: BookingPackageType;
  hours: number;
  days: number;
  extraHours: number;
  distanceKm: number;
  includeNightDriving: boolean;
  isEmergency: boolean;
  serviceTypeId: string;
}

export interface PricingBreakdown {
  baseFare: number;
  packageLabel: string;
  extraHoursCharge: number;
  distanceCharge: number;
  nightAllowance: number;
  emergencySurcharge: number;
  driverAllowance: number;
  multiDayDiscount: number;
  subtotal: number;
  platformFee: number;
  taxAmount: number;
  total: number;
  lineItems: { label: string; amount: number; note?: string; isDiscount?: boolean }[];
}

export interface Booking {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  pickupLocation: string;
  pickupCoords: { lat: number; lng: number };
  destination: string;
  destinationCoords: { lat: number; lng: number };
  distanceKm: number;
  travelDate: string;
  travelTime: string;
  serviceTypeId: string;
  serviceTypeName: string;
  vehicleTypeId: string;
  vehicleTypeName: string;
  packageType: BookingPackageType;
  hours: number;
  days: number;
  extraHours: number;
  includeNightDriving: boolean;
  isEmergency: boolean;
  notes: string;
  status: BookingStatus;
  pricing: PricingBreakdown;
  createdAt: string;
  ratingSubmitted?: boolean;
}

export interface ServiceCategory {
  id: string;
  name: string;
  shortTag: string;
  description: string;
  recommendedPackage: BookingPackageType;
  themeVariant: 'royal' | 'navy' | 'gold' | 'teal' | 'purple';
  active: boolean;
  imageUrl?: string;
}

export interface VehicleCategory {
  id: string;
  name: string;
  categoryGroup: 'Four Wheeler' | 'Two Wheeler' | 'Commercial / Group';
  transmissionNote: string;
  description: string;
  popularModels: string;
  active: boolean;
}

export interface Review {
  id: string;
  driverId: string;
  driverName: string;
  customerId: string;
  customerName: string;
  bookingId?: string;
  rating: number;
  comment: string;
  tripType: string;
  createdAt: string;
  approved: boolean;
}

export interface AppNotification {
  id: string;
  role: UserRole | 'all';
  userId?: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'booking' | 'pricing' | 'verification' | 'review' | 'system';
}

export interface WebsiteContent {
  heroHeadline: string;
  heroSubheadline: string;
  announcementText: string;
  whatsappNumber: string;
  supportPhone: string;
  supportEmail: string;
  headquartersAddress: string;
  companyTagline: string;
}

export interface AuthSession {
  role: UserRole;
  userId: string;
  name: string;
  email: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}
