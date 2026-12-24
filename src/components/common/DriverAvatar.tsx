import { useState } from 'react';
import { DriverProfile } from '../../types/drivernet';

interface DriverAvatarProps {
  driver: Pick<DriverProfile, 'name' | 'photoUrl' | 'avatarGradient' | 'initials'>;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-10 h-10 text-xs rounded-lg',
  md: 'w-14 h-14 text-sm rounded-xl',
  lg: 'w-20 h-20 text-lg rounded-2xl',
  xl: 'w-28 h-28 text-2xl rounded-2xl',
};

export function DriverAvatar({ driver, size = 'md', className = '' }: DriverAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (driver.photoUrl && !imgFailed) {
    return (
      <div className={`${SIZE_MAP[size]} overflow-hidden shrink-0 bg-slate-200 ${className}`}>
        <img
          src={driver.photoUrl}
          alt={`Portrait of ${driver.name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      aria-label={`Portrait placeholder for ${driver.name}`}
      className={`${SIZE_MAP[size]} bg-gradient-to-br ${driver.avatarGradient} text-white font-display font-semibold flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {driver.initials}
    </div>
  );
}
