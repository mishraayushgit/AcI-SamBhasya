import React, { TableHTMLAttributes, HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export const Table: React.FC<TableHTMLAttributes<HTMLTableElement>> = ({ className, children, ...props }) => (
  <div className="w-full overflow-x-auto border border-slate-200 rounded-lg">
    <table className={cn('w-full text-left text-xs border-collapse', className)} {...props}>
      {children}
    </table>
  </div>
);

export const TableHeader: React.FC<HTMLAttributes<HTMLTableSectionElement>> = ({ className, children, ...props }) => (
  <thead className={cn('bg-slate-50/80 border-b border-slate-200 text-slate-600 font-medium', className)} {...props}>
    {children}
  </thead>
);

export const TableBody: React.FC<HTMLAttributes<HTMLTableSectionElement>> = ({ className, children, ...props }) => (
  <tbody className={cn('divide-y divide-slate-100 bg-white', className)} {...props}>
    {children}
  </tbody>
);

export const TableRow: React.FC<HTMLAttributes<HTMLTableRowElement>> = ({ className, children, ...props }) => (
  <tr className={cn('hover:bg-slate-50/60 transition-colors h-10', className)} {...props}>
    {children}
  </tr>
);

export const TableHead: React.FC<ThHTMLAttributes<HTMLTableCellElement>> = ({ className, children, ...props }) => (
  <th
    className={cn(
      'px-3.5 py-2.5 text-xs font-semibold text-slate-700 tracking-tight whitespace-nowrap',
      className
    )}
    {...props}
  >
    {children}
  </th>
);

export const TableCell: React.FC<TdHTMLAttributes<HTMLTableCellElement>> = ({ className, children, ...props }) => (
  <td className={cn('px-3.5 py-2.5 text-xs text-slate-800 whitespace-nowrap', className)} {...props}>
    {children}
  </td>
);
