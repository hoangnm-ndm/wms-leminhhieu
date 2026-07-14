import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const Select = React.forwardRef(({ className, options = [], error, ...props }, ref) => {
  return (
    <div className="w-full">
      <select
        className={twMerge(
          'flex h-9 w-full rounded-md border border-input bg-background/50 px-3 py-1 text-sm shadow-sm transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 text-foreground',
          error && 'border-destructive focus-visible:ring-destructive focus-visible:border-destructive',
          className
        )}
        ref={ref}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-card text-foreground">
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <span className="text-xs text-destructive mt-1 block font-medium">
          {error.message || error}
        </span>
      )}
    </div>
  );
});

Select.displayName = 'Select';
