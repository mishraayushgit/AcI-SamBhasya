import React from 'react';
import { cn } from '../../utils/cn';

export interface AvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  statusIndicator?: 'online' | 'busy' | 'offline';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  src,
  size = 'md',
  statusIndicator,
  className,
}) => {
  const sizeStyles = {
    sm: 'w-7 h-7 text-[11px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm',
  };

  const getInitials = (fullName: string) => {
    const parts = fullName.replace(/^(Dr\.|MD|RN|NP)\s+/i, '').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  return (
    <div className={cn('relative inline-flex shrink-0 select-none', className)}>
      {src ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          className={cn('rounded-full object-cover border border-slate-200', sizeStyles[size])}
        />
      ) : (
        <div
          className={cn(
            'rounded-full bg-slate-800 text-white font-semibold flex items-center justify-center border border-slate-700/20',
            sizeStyles[size]
          )}
        >
          {getInitials(name)}
        </div>
      )}
      {statusIndicator && (
        <span
          className={cn(
            'absolute bottom-0 right-0 w-2 h-2 rounded-full border border-white',
            statusIndicator === 'online' && 'bg-emerald-500',
            statusIndicator === 'busy' && 'bg-amber-500',
            statusIndicator === 'offline' && 'bg-slate-400'
          )}
        />
      )}
    </div>
  );
};
