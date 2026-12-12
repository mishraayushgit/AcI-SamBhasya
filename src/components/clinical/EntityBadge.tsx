import React from 'react';
import { ClinicalEntity } from '../../types/clinical';
import { cn } from '../../utils/cn';

export interface EntityBadgeProps {
  entity: ClinicalEntity;
  showCode?: boolean;
  className?: string;
  onClick?: () => void;
}

export const EntityBadge: React.FC<EntityBadgeProps> = ({
  entity,
  showCode = false,
  className,
  onClick,
}) => {
  const categoryStyles: Record<string, string> = {
    symptom: 'border-amber-200 bg-amber-50/70 text-amber-900',
    condition: 'border-blue-200 bg-blue-50/70 text-blue-900',
    medication: 'border-teal-200 bg-teal-50/70 text-teal-900',
    dosage: 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
    anatomy: 'border-purple-200 bg-purple-50/70 text-purple-900',
    vital_sign: 'border-slate-200 bg-slate-100 text-slate-800',
    lab_test: 'border-indigo-200 bg-indigo-50/70 text-indigo-900',
    procedure: 'border-cyan-200 bg-cyan-50/70 text-cyan-900',
    allergy: 'border-rose-200 bg-rose-50/70 text-rose-900',
  };

  const style = categoryStyles[entity.category] || 'border-slate-200 bg-slate-50 text-slate-800';

  return (
    <span
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium border rounded select-none',
        style,
        onClick && 'cursor-pointer hover:opacity-90',
        className
      )}
    >
      <span className="font-semibold">{entity.text}</span>
      <span className="text-[10px] text-slate-400 font-normal uppercase tracking-wider">
        {entity.category}
      </span>
      {showCode && entity.matchedCode && (
        <span className="text-[10px] font-mono tabular-nums text-slate-600 bg-white/70 px-1 py-0.2 rounded border border-black/5">
          {entity.matchedCode.code}
        </span>
      )}
    </span>
  );
};
