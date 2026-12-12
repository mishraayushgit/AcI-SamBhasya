import React, { forwardRef, useState } from 'react';
import { Search as SearchIcon, X, Command } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface SearchBarProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  onClear?: () => void;
  onSubmit?: (query: string) => void;
  size?: 'sm' | 'md';
  hotkey?: boolean;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
  (
    {
      value: controlledValue,
      onChange,
      placeholder = 'Search patients, MRN, clinical encounters, ICD-10...',
      className,
      onClear,
      onSubmit,
      size = 'md',
      hotkey = true,
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = useState('');
    const isControlled = controlledValue !== undefined;
    const currentValue = isControlled ? controlledValue : internalValue;

    const handleTextChange = (text: string) => {
      if (!isControlled) {
        setInternalValue(text);
      }
      onChange?.(text);
    };

    const handleClear = () => {
      handleTextChange('');
      onClear?.();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        onSubmit?.(currentValue);
      }
    };

    return (
      <div
        className={cn(
          'relative flex items-center w-full transition-all duration-150',
          className
        )}
      >
        <SearchIcon
          className={cn(
            'absolute left-3 text-slate-400 pointer-events-none transition-colors',
            size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'
          )}
        />
        <input
          ref={ref}
          type="text"
          value={currentValue}
          onChange={(e) => handleTextChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={cn(
            'w-full bg-slate-50/70 hover:bg-slate-50 focus:bg-white text-slate-900 border border-slate-200/90 rounded-md transition-all',
            'placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-700 focus:border-teal-700',
            size === 'sm'
              ? 'pl-8.5 pr-8 py-1.5 text-[11px] h-8'
              : 'pl-9 pr-14 py-2 text-xs h-9'
          )}
        />
        <div className="absolute right-2.5 flex items-center gap-1.5">
          {currentValue ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search query"
              className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            hotkey && (
              <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-400 bg-white border border-slate-200 rounded shadow-2xs pointer-events-none">
                <Command className="w-2.5 h-2.5" /> K
              </kbd>
            )
          )}
        </div>
      </div>
    );
  }
);

SearchBar.displayName = 'SearchBar';
