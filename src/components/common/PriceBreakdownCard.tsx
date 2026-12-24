import { PricingBreakdown } from '../../types/drivernet';
import { formatCurrency } from '../../utils/format';

interface PriceBreakdownCardProps {
  breakdown: PricingBreakdown;
  title?: string;
  dark?: boolean;
  compact?: boolean;
}

export function PriceBreakdownCard({
  breakdown,
  title = 'Transparent Fare Breakdown',
  dark = false,
  compact = false,
}: PriceBreakdownCardProps) {
  return (
    <div
      className={`rounded-xl border ${
        dark
          ? 'bg-slate-900/90 border-slate-700 text-slate-100'
          : 'bg-slate-50 border-slate-200 text-slate-900'
      } ${compact ? 'p-4' : 'p-5'}`}
    >
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-current/10">
        <h4 className={`font-display font-semibold ${compact ? 'text-sm' : 'text-base'}`}>
          {title}
        </h4>
        <span
          className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}
        >
          Live Estimate
        </span>
      </div>

      <div className="space-y-2.5 text-sm">
        {breakdown.lineItems.map((item, idx) => (
          <div key={`${item.label}-${idx}`} className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className={item.isDiscount ? 'text-emerald-600 font-medium' : dark ? 'text-slate-200' : 'text-slate-700'}>
                {item.label}
              </div>
              {item.note && (
                <div className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {item.note}
                </div>
              )}
            </div>
            <div
              className={`font-mono tabular-nums shrink-0 font-medium ${
                item.isDiscount
                  ? 'text-emerald-600'
                  : dark
                    ? 'text-white'
                    : 'text-slate-900'
              }`}
            >
              {item.amount < 0 ? `-${formatCurrency(Math.abs(item.amount))}` : formatCurrency(item.amount)}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-3 border-t border-current/15 flex items-baseline justify-between gap-3">
        <div>
          <div className="font-display font-semibold text-base">Estimated Total</div>
          <div className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            Driver charges + platform rules synced live
          </div>
        </div>
        <div
          className={`font-mono tabular-nums text-2xl font-bold ${
            dark ? 'text-amber-400' : 'text-blue-700'
          }`}
        >
          {formatCurrency(breakdown.total)}
        </div>
      </div>
    </div>
  );
}
