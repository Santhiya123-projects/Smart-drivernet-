import React from 'react';

interface VehicleGraphicProps {
  vehicleId: string;
  className?: string;
}

const PALETTES: Record<string, { bg: string; stroke: string; accent: string }> = {
  car: { bg: 'from-blue-50 to-indigo-100', stroke: '#1e3a8a', accent: '#2563eb' },
  hatchback: { bg: 'from-sky-50 to-blue-100', stroke: '#0c4a6e', accent: '#0284c7' },
  sedan: { bg: 'from-indigo-50 to-slate-200', stroke: '#1e293b', accent: '#1d4ed8' },
  suv: { bg: 'from-slate-100 to-cyan-100', stroke: '#0f172a', accent: '#0891b2' },
  'luxury-car': { bg: 'from-slate-900 to-slate-800', stroke: '#f8fafc', accent: '#f59e0b' },
  bike: { bg: 'from-purple-50 to-indigo-100', stroke: '#312e81', accent: '#7c3aed' },
  scooter: { bg: 'from-teal-50 to-cyan-100', stroke: '#115e59', accent: '#0d9488' },
  van: { bg: 'from-slate-100 to-blue-100', stroke: '#1e3a8a', accent: '#3b82f6' },
  'tempo-traveller': { bg: 'from-amber-50 to-orange-100', stroke: '#78350f', accent: '#d97706' },
  'mini-bus': { bg: 'from-cyan-50 to-slate-200', stroke: '#164e63', accent: '#0891b2' },
  'tourist-bus': { bg: 'from-slate-900 to-blue-950', stroke: '#f1f5f9', accent: '#38bdf8' },
};

export function VehicleGraphic({ vehicleId, className = 'w-full h-28' }: VehicleGraphicProps) {
  const palette = PALETTES[vehicleId] ?? PALETTES.car;

  const renderShape = () => {
    switch (vehicleId) {
      case 'hatchback':
        return (
          <g stroke={palette.stroke} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 62h104l4-10-14-10-20-16H48L30 42l-8 8v12z" fill={palette.accent} fillOpacity="0.14" />
            <path d="M48 42h44l-12-11H56z" fill={palette.accent} fillOpacity="0.28" />
            <circle cx="46" cy="64" r="9" fill="#ffffff" />
            <circle cx="46" cy="64" r="4" fill={palette.accent} />
            <circle cx="104" cy="64" r="9" fill="#ffffff" />
            <circle cx="104" cy="64" r="4" fill={palette.accent} />
          </g>
        );
      case 'sedan':
        return (
          <g stroke={palette.stroke} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 62h128v-11l-18-5-26-18H56L34 46l-18 4v12z" fill={palette.accent} fillOpacity="0.14" />
            <path d="M42 46h54L78 32H58z" fill={palette.accent} fillOpacity="0.28" />
            <circle cx="44" cy="64" r="9.5" fill="#ffffff" />
            <circle cx="44" cy="64" r="4" fill={palette.accent} />
            <circle cx="116" cy="64" r="9.5" fill="#ffffff" />
            <circle cx="116" cy="64" r="4" fill={palette.accent} />
          </g>
        );
      case 'suv':
        return (
          <g stroke={palette.stroke} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 62h124V44l-14-4-18-18H40L26 42l-8 4v16z" fill={palette.accent} fillOpacity="0.16" />
            <path d="M36 41h70l-12-13H45z" fill={palette.accent} fillOpacity="0.28" />
            <line x1="68" y1="28" x2="68" y2="41" />
            <circle cx="45" cy="64" r="11" fill="#ffffff" />
            <circle cx="45" cy="64" r="4.5" fill={palette.accent} />
            <circle cx="115" cy="64" r="11" fill="#ffffff" />
            <circle cx="115" cy="64" r="4.5" fill={palette.accent} />
          </g>
        );
      case 'luxury-car':
        return (
          <g stroke={palette.stroke} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 62h132v-9l-14-7-28-19H54L30 46l-16 6v10z" fill={palette.accent} fillOpacity="0.22" />
            <path d="M40 45h62L82 31H57z" stroke={palette.accent} fill={palette.accent} fillOpacity="0.25" />
            <line x1="16" y1="53" x2="144" y2="53" stroke={palette.accent} strokeWidth="1.2" opacity="0.7" />
            <circle cx="43" cy="64" r="9.5" fill="#0f172a" stroke={palette.accent} />
            <circle cx="43" cy="64" r="3.5" fill={palette.accent} />
            <circle cx="117" cy="64" r="9.5" fill="#0f172a" stroke={palette.accent} />
            <circle cx="117" cy="64" r="3.5" fill={palette.accent} />
          </g>
        );
      case 'bike':
        return (
          <g stroke={palette.stroke} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="42" cy="60" r="14" fill="#ffffff" />
            <circle cx="118" cy="60" r="14" fill="#ffffff" />
            <circle cx="42" cy="60" r="5" fill={palette.accent} />
            <circle cx="118" cy="60" r="5" fill={palette.accent} />
            <path d="M42 60l24-22h22l18 22M66 38l-8-10h12M88 38l8-16h12" stroke={palette.accent} />
            <path d="M62 38l18 22h38" />
            <path d="M58 43h22" strokeWidth="4" />
          </g>
        );
      case 'scooter':
        return (
          <g stroke={palette.stroke} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="44" cy="62" r="10" fill="#ffffff" />
            <circle cx="116" cy="62" r="10" fill="#ffffff" />
            <circle cx="44" cy="62" r="4" fill={palette.accent} />
            <circle cx="116" cy="62" r="4" fill={palette.accent} />
            <path d="M36 52h32l12 10h24V40l-10-14h-10" fill={palette.accent} fillOpacity="0.14" />
            <path d="M36 42h34" strokeWidth="4" stroke={palette.accent} />
          </g>
        );
      case 'van':
        return (
          <g stroke={palette.stroke} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 62h120V44l-14-18H28a8 8 0 0 0-8 8v28z" fill={palette.accent} fillOpacity="0.15" />
            <rect x="30" y="34" width="28" height="14" rx="2" fill={palette.accent} fillOpacity="0.25" />
            <rect x="66" y="34" width="28" height="14" rx="2" fill={palette.accent} fillOpacity="0.25" />
            <path d="M102 34h22l8 14h-30z" fill={palette.accent} fillOpacity="0.28" />
            <circle cx="46" cy="64" r="9.5" fill="#ffffff" />
            <circle cx="114" cy="64" r="9.5" fill="#ffffff" />
          </g>
        );
      case 'tempo-traveller':
        return (
          <g stroke={palette.stroke} strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 62h132V38l-16-16H22a8 8 0 0 0-8 8v32z" fill={palette.accent} fillOpacity="0.15" />
            <rect x="24" y="30" width="22" height="14" rx="2" fill={palette.accent} fillOpacity="0.26" />
            <rect x="52" y="30" width="22" height="14" rx="2" fill={palette.accent} fillOpacity="0.26" />
            <rect x="80" y="30" width="22" height="14" rx="2" fill={palette.accent} fillOpacity="0.26" />
            <path d="M108 30h24l8 14h-32z" fill={palette.accent} fillOpacity="0.32" />
            <circle cx="42" cy="64" r="9.5" fill="#ffffff" />
            <circle cx="118" cy="64" r="9.5" fill="#ffffff" />
          </g>
        );
      case 'mini-bus':
        return (
          <g stroke={palette.stroke} strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="14" y="20" width="132" height="42" rx="7" fill={palette.accent} fillOpacity="0.16" />
            <rect x="24" y="28" width="20" height="14" rx="2" fill={palette.accent} fillOpacity="0.28" />
            <rect x="50" y="28" width="20" height="14" rx="2" fill={palette.accent} fillOpacity="0.28" />
            <rect x="76" y="28" width="20" height="14" rx="2" fill={palette.accent} fillOpacity="0.28" />
            <rect x="102" y="28" width="34" height="14" rx="2" fill={palette.accent} fillOpacity="0.34" />
            <circle cx="42" cy="64" r="9.5" fill="#ffffff" />
            <circle cx="118" cy="64" r="9.5" fill="#ffffff" />
          </g>
        );
      case 'tourist-bus':
        return (
          <g stroke={palette.stroke} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="10" y="18" width="140" height="44" rx="6" fill={palette.accent} fillOpacity="0.18" />
            <line x1="12" y1="45" x2="148" y2="45" stroke={palette.accent} strokeWidth="1.5" />
            <rect x="18" y="25" width="22" height="15" rx="2" fill={palette.accent} fillOpacity="0.32" />
            <rect x="44" y="25" width="22" height="15" rx="2" fill={palette.accent} fillOpacity="0.32" />
            <rect x="70" y="25" width="22" height="15" rx="2" fill={palette.accent} fillOpacity="0.32" />
            <rect x="96" y="25" width="22" height="15" rx="2" fill={palette.accent} fillOpacity="0.32" />
            <rect x="122" y="25" width="22" height="17" rx="2" fill={palette.accent} fillOpacity="0.45" />
            <circle cx="38" cy="64" r="9" fill="#0f172a" stroke={palette.accent} />
            <circle cx="108" cy="64" r="9" fill="#0f172a" stroke={palette.accent} />
            <circle cx="128" cy="64" r="9" fill="#0f172a" stroke={palette.accent} />
          </g>
        );
      default:
        return (
          <g stroke={palette.stroke} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 62h124v-10l-18-6-22-18H56L34 46l-16 6v10z" fill={palette.accent} fillOpacity="0.15" />
            <path d="M42 46h54L78 33H58z" fill={palette.accent} fillOpacity="0.28" />
            <circle cx="44" cy="64" r="9.5" fill="#ffffff" />
            <circle cx="44" cy="64" r="4" fill={palette.accent} />
            <circle cx="116" cy="64" r="9.5" fill="#ffffff" />
            <circle cx="116" cy="64" r="4" fill={palette.accent} />
          </g>
        );
    }
  };

  return (
    <div
      className={`bg-gradient-to-br ${palette.bg} flex items-center justify-center rounded-xl overflow-hidden ${className}`}
    >
      <svg viewBox="0 0 160 84" className="w-full h-full max-w-[200px] p-2" role="img" aria-label={vehicleId}>
        <line x1="12" y1="73" x2="148" y2="73" stroke={palette.accent} strokeOpacity="0.28" strokeWidth="2" strokeDasharray="6 6" />
        {renderShape()}
      </svg>
    </div>
  );
}
