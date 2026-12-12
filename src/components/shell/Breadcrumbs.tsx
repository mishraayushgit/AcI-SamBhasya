import React from 'react';
import { ChevronRight } from 'lucide-react';
import { BreadcrumbItem, AppRoute } from '../../types/navigation';
import { useRouter } from '../../context/RouterContext';
import { cn } from '../../utils/cn';

export interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className }) => {
  const { breadcrumbs: contextBreadcrumbs, navigate } = useRouter();
  const list = items || contextBreadcrumbs;

  if (!list || list.length <= 1) return null;

  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center text-xs text-slate-500', className)}>
      <ol className="flex items-center gap-1.5 list-none p-0 m-0">
        {list.map((item, index) => {
          const isLast = index === list.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-1.5">
              {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
              {item.href && !isLast ? (
                <button
                  type="button"
                  onClick={() => navigate(item.href as AppRoute)}
                  className="hover:text-slate-900 transition-colors cursor-pointer select-none truncate max-w-[160px]"
                >
                  {item.label}
                </button>
              ) : (
                <span
                  className={cn(
                    'truncate max-w-[200px]',
                    isLast ? 'text-slate-800 font-medium' : 'text-slate-500'
                  )}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
