import { ArrowRight, CheckCircle2, Clock, ShieldCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DriverProfile } from '../../types/drivernet';
import { formatCurrency } from '../../utils/format';
import { DriverAvatar } from '../common/DriverAvatar';

interface DriverCardProps {
  driver: DriverProfile;
  onBook?: (driver: DriverProfile) => void;
  onCompareToggle?: (driver: DriverProfile) => void;
  isCompared?: boolean;
  dark?: boolean;
}

export function DriverCard({
  driver,
  onBook,
  onCompareToggle,
  isCompared = false,
  dark = false,
}: DriverCardProps) {
  return (
    <article
      className={`group rounded-2xl border transition-all duration-200 flex flex-col h-full ${
        dark
          ? 'bg-slate-900 border-slate-800 hover:border-amber-500/50 text-white'
          : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-lg text-slate-900'
      } p-5`}
    >
      {/* Header row: avatar + identity */}
      <div className="flex items-start gap-4">
        <DriverAvatar driver={driver} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-semibold text-lg truncate">{driver.name}</h3>
            {driver.verified && (
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${dark ? 'text-amber-400' : 'text-blue-600'}`}
                aria-label="Licence Verified"
              />
            )}
          </div>
          <p className={`text-xs mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            {driver.area}, {driver.city}
          </p>
          <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mt-2 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
            <span className="inline-flex items-center gap-1 font-medium">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-mono tabular-nums">{driver.rating.toFixed(1)}</span>
              <span className={dark ? 'text-slate-400' : 'text-slate-400'}>({driver.totalReviews})</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{driver.experienceYears} yrs exp</span>
            <span aria-hidden="true">·</span>
            <span className={driver.available ? (dark ? 'text-emerald-400 font-medium' : 'text-emerald-700 font-medium') : 'text-amber-600 font-medium'}>
              {driver.available ? 'Available' : 'Busy'}
            </span>
          </div>
        </div>
      </div>

      {/* Metadata lines — zero pill clutter */}
      <div className={`mt-4 pt-4 border-t ${dark ? 'border-slate-800' : 'border-slate-100'} space-y-2 text-xs flex-1`}>
        <div className="flex items-center justify-between gap-2">
          <span className={dark ? 'text-slate-400' : 'text-slate-500'}>Verification</span>
          <span className={`font-medium ${driver.verified ? (dark ? 'text-amber-300' : 'text-blue-700') : 'text-amber-600'}`}>
            {driver.verified ? 'Licence Verified' : 'Pending Review'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className={dark ? 'text-slate-400' : 'text-slate-500'}>Languages</span>
          <span className={`truncate max-w-[65%] text-right font-medium ${dark ? 'text-slate-200' : 'text-slate-700'}`}>
            {driver.languages.join(', ')}
          </span>
        </div>
        <div className="flex items-start justify-between gap-2">
          <span className={dark ? 'text-slate-400' : 'text-slate-500'}>Vehicles</span>
          <span className={`truncate max-w-[65%] text-right capitalize ${dark ? 'text-slate-200' : 'text-slate-700'}`}>
            {driver.vehicleTypes.slice(0, 4).map((v) => v.replace('-', ' ')).join(' · ')}
            {driver.vehicleTypes.length > 4 ? ` +${driver.vehicleTypes.length - 4}` : ''}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className={dark ? 'text-slate-400' : 'text-slate-500'}>Response</span>
          <span className={`inline-flex items-center gap-1 font-mono tabular-nums ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
            <Clock className="w-3 h-3" />
            ~{driver.responseTimeMinutes} min
          </span>
        </div>
      </div>

      {/* Pricing row */}
      <div className={`mt-4 pt-4 border-t ${dark ? 'border-slate-800' : 'border-slate-100'} grid grid-cols-2 gap-3`}>
        <div>
          <div className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>Hourly Rate</div>
          <div className={`font-mono tabular-nums text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
            {formatCurrency(driver.pricing.hourlyRate)}
            <span className={`text-xs font-normal ${dark ? 'text-slate-400' : 'text-slate-500'}`}>/hr</span>
          </div>
        </div>
        <div className="text-right">
          <div className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>Full Day (10h)</div>
          <div className={`font-mono tabular-nums text-lg font-bold ${dark ? 'text-amber-400' : 'text-blue-700'}`}>
            {formatCurrency(driver.pricing.fullDayRate)}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center gap-2">
        <Link
          to={`/drivers/${driver.id}`}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
            dark
              ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
              : 'border-slate-300 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span>View Profile</span>
        </Link>
        {onBook ? (
          <button
            type="button"
            onClick={() => onBook(driver)}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              dark
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-blue-700 hover:bg-blue-800 text-white'
            }`}
          >
            <span>Book Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <Link
            to={`/drivers/${driver.id}?book=1`}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              dark
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-blue-700 hover:bg-blue-800 text-white'
            }`}
          >
            <span>Book Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {onCompareToggle && (
        <button
          type="button"
          onClick={() => onCompareToggle(driver)}
          className={`mt-2 w-full inline-flex items-center justify-center gap-1.5 text-xs py-1.5 rounded-md transition-colors ${
            isCompared
              ? 'text-blue-700 bg-blue-50 font-medium'
              : dark
                ? 'text-slate-400 hover:text-white'
                : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{isCompared ? 'Added to Compare' : 'Compare Charges'}</span>
        </button>
      )}
    </article>
  );
}
