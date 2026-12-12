import React from 'react';
import { cn } from '../../utils/cn';

export interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className }) => (
  <div
    className={cn(
      'w-8 h-8 rounded-[6px] bg-[#0B5E6B] text-white flex items-center justify-center shrink-0 border border-[#084953]',
      className
    )}
    aria-label="ACI-SAMBHASYA"
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="w-4 h-4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 12h3l2-5 4 10 2-5h5" />
    </svg>
  </div>
);
