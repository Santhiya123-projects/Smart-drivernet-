import { BookingPackageType, PricingBreakdown, PricingCalculationInput } from '../types/drivernet';

export const PACKAGE_OPTIONS: {
  id: BookingPackageType;
  label: string;
  shortLabel: string;
  durationHint: string;
}[] = [
  { id: 'per_hour', label: 'Per Hour', shortLabel: '1 Hr', durationHint: 'Flexible hourly billing' },
  { id: 'two_hours', label: '2 Hours Package', shortLabel: '2 Hrs', durationHint: 'Quick errands & hospital visits' },
  { id: 'four_hours', label: '4 Hours Package', shortLabel: '4 Hrs', durationHint: 'City meetings & shopping' },
  { id: 'half_day', label: 'Half Day (6 Hours)', shortLabel: '6 Hrs', durationHint: 'Morning or evening schedule' },
  { id: 'full_day', label: 'Full Day (10 Hours)', shortLabel: '10 Hrs', durationHint: 'Complete day city travel' },
  { id: 'outstation', label: 'Outstation Trip', shortLabel: 'Outstation', durationHint: 'Intercity round or one-way trip' },
  { id: 'multiple_days', label: 'Multiple Days', shortLabel: 'Multi-Day', durationHint: '2+ days dedicated driver' },
  { id: 'night_driving', label: 'Night Driving', shortLabel: 'Night', durationHint: '10 PM to 5 AM safe return' },
  { id: 'emergency', label: 'Emergency Booking', shortLabel: 'Emergency', durationHint: 'Priority dispatch within 30 min' },
];

export function calculateBookingPrice(input: PricingCalculationInput): PricingBreakdown {
  const {
    driverPricing,
    rules,
    packageType,
    hours,
    days,
    extraHours,
    distanceKm,
    includeNightDriving,
    isEmergency,
    serviceTypeId,
  } = input;

  const safeHours = Math.max(1, hours || 1);
  const safeDays = Math.max(1, days || 1);
  const safeExtraHours = Math.max(0, extraHours || 0);
  const safeDistance = Math.max(0, distanceKm || 0);

  let baseFare = 0;
  let packageLabel = 'Per Hour';
  let driverAllowance = 0;
  let distanceCharge = 0;
  let multiDayDiscount = 0;

  switch (packageType) {
    case 'per_hour':
      packageLabel = `Per Hour (${safeHours} hr${safeHours > 1 ? 's' : ''})`;
      baseFare = driverPricing.hourlyRate * safeHours;
      break;
    case 'two_hours':
      packageLabel = '2 Hours Package';
      baseFare = driverPricing.twoHoursRate;
      break;
    case 'four_hours':
      packageLabel = '4 Hours Package';
      baseFare = driverPricing.fourHoursRate;
      break;
    case 'half_day':
      packageLabel = 'Half Day (6 Hours)';
      baseFare = driverPricing.halfDayRate;
      break;
    case 'full_day':
      packageLabel = 'Full Day (10 Hours)';
      baseFare = driverPricing.fullDayRate;
      driverAllowance = Math.round(rules.driverDailyFoodAllowance * 0.5);
      break;
    case 'outstation':
      packageLabel = `Outstation Trip (${safeDays} day${safeDays > 1 ? 's' : ''})`;
      baseFare = driverPricing.outstationRatePerDay * safeDays;
      driverAllowance = rules.driverDailyFoodAllowance * safeDays;
      if (safeDistance > rules.minOutstationDistanceKm) {
        distanceCharge = Math.round(
          (safeDistance - rules.minOutstationDistanceKm) * rules.outstationPerKmRate
        );
      }
      break;
    case 'multiple_days':
      packageLabel = `Multiple Days (${safeDays} days)`;
      baseFare = driverPricing.outstationRatePerDay * safeDays;
      driverAllowance = rules.driverDailyFoodAllowance * safeDays;
      if (safeDays >= 2) {
        multiDayDiscount = Math.round((baseFare * rules.multiDayDiscountPercent) / 100);
      }
      if (safeDistance > rules.minOutstationDistanceKm) {
        distanceCharge = Math.round(
          (safeDistance - rules.minOutstationDistanceKm) * rules.outstationPerKmRate
        );
      }
      break;
    case 'night_driving':
      packageLabel = `Night Driving (${safeHours} hr${safeHours > 1 ? 's' : ''})`;
      baseFare = Math.max(driverPricing.fourHoursRate, driverPricing.hourlyRate * safeHours);
      break;
    case 'emergency':
      packageLabel = `Emergency Priority (${safeHours} hr${safeHours > 1 ? 's' : ''})`;
      baseFare = Math.max(driverPricing.twoHoursRate, driverPricing.hourlyRate * safeHours);
      break;
    default:
      packageLabel = 'Standard Driving';
      baseFare = driverPricing.fourHoursRate;
  }

  // Extra hour charge includes admin-configured surcharge percentage
  const adjustedExtraHourRate = Math.round(
    driverPricing.extraHourRate * (1 + rules.extraHourPenaltyPercent / 100)
  );
  const extraHoursCharge = safeExtraHours * adjustedExtraHourRate;

  // Night allowance applies if toggled on OR night package/service selected
  const nightTriggered =
    includeNightDriving || packageType === 'night_driving' || serviceTypeId === 'night-driving';
  const nightAllowance = nightTriggered
    ? Math.max(driverPricing.nightDrivingAllowance, rules.nightAllowanceBase)
    : 0;

  // Emergency surcharge applies if toggled on OR emergency package/service selected
  const emergencyTriggered =
    isEmergency || packageType === 'emergency' || serviceTypeId === 'emergency-driving';
  const emergencySurcharge = emergencyTriggered
    ? Math.round(baseFare * Math.max(0, rules.emergencyMultiplier - 1))
    : 0;

  const lineItems: PricingBreakdown['lineItems'] = [
    {
      label: packageLabel,
      amount: baseFare,
      note: 'Driver-configured base rate',
    },
  ];

  if (extraHoursCharge > 0) {
    lineItems.push({
      label: `Extra Hours (${safeExtraHours} hr × ₹${adjustedExtraHourRate})`,
      amount: extraHoursCharge,
      note: rules.extraHourPenaltyPercent > 0 ? `Includes ${rules.extraHourPenaltyPercent}% overtime rule` : undefined,
    });
  }

  if (distanceCharge > 0) {
    lineItems.push({
      label: `Distance Charge (beyond ${rules.minOutstationDistanceKm} km)`,
      amount: distanceCharge,
      note: `₹${rules.outstationPerKmRate}/km estimated`,
    });
  }

  if (driverAllowance > 0) {
    lineItems.push({
      label: 'Driver Allowance (Food & Stay)',
      amount: driverAllowance,
      note: packageType === 'full_day' ? 'Day meal allowance' : `${safeDays} day(s) outstation`,
    });
  }

  if (nightAllowance > 0) {
    lineItems.push({
      label: 'Night Driving Allowance',
      amount: nightAllowance,
      note: '10:00 PM – 5:00 AM window',
    });
  }

  if (emergencySurcharge > 0) {
    lineItems.push({
      label: 'Emergency Priority Dispatch',
      amount: emergencySurcharge,
      note: `${rules.emergencyMultiplier.toFixed(2)}× surge rule`,
    });
  }

  if (multiDayDiscount > 0) {
    lineItems.push({
      label: `Multi-Day Savings (${rules.multiDayDiscountPercent}%)`,
      amount: -multiDayDiscount,
      isDiscount: true,
    });
  }

  const subtotal = Math.max(
    0,
    baseFare + extraHoursCharge + distanceCharge + driverAllowance + nightAllowance + emergencySurcharge - multiDayDiscount
  );

  const platformFee = Math.round((subtotal * rules.platformFeePercent) / 100);
  const taxAmount = Math.round(((subtotal + platformFee) * rules.taxPercent) / 100);
  const total = subtotal + platformFee + taxAmount;

  lineItems.push({
    label: `Platform Service Fee (${rules.platformFeePercent}%)`,
    amount: platformFee,
    note: 'Verification & dispatch support',
  });

  lineItems.push({
    label: `Taxes & GST (${rules.taxPercent}%)`,
    amount: taxAmount,
  });

  return {
    baseFare,
    packageLabel,
    extraHoursCharge,
    distanceCharge,
    nightAllowance,
    emergencySurcharge,
    driverAllowance,
    multiDayDiscount,
    subtotal,
    platformFee,
    taxAmount,
    total,
    lineItems,
  };
}
