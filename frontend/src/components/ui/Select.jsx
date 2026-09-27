import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Select = forwardRef(
  (
    {
      className,
      containerClassName,
      leftIcon,
      rightIcon,
      size = 'sm',
      variant = 'default',
      hasError = false,
      fullWidth = false,
      disabled = false,
      options,
      children,
      ...props
    },
    ref
  ) => {
    const iconSize = size === 'lg' ? 16 : size === 'md' ? 14 : 13;

    return (
      <div
        className={cn(
          'relative inline-flex items-center shrink-0 group',
          fullWidth ? 'w-full' : 'w-auto',
          containerClassName
        )}
      >
        {leftIcon && (
          <div className="absolute left-2.5 sm:left-3 flex items-center pointer-events-none text-[var(--color-text-muted)] group-hover:text-[var(--color-text-secondary)] transition-colors shrink-0 z-10">
            {React.isValidElement(leftIcon)
              ? React.cloneElement(leftIcon, {
                  size: leftIcon.props.size || iconSize,
                  className: cn('shrink-0', leftIcon.props.className),
                })
              : leftIcon}
          </div>
        )}

        <select
          ref={ref}
          disabled={disabled}
          className={cn(
            // Reset and base layout
            'appearance-none w-full cursor-pointer select-none transition-colors duration-150',
            'bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]',
            'border border-[var(--color-border-subtle)] hover:border-[var(--color-border-default)]',
            'focus:outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)]',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100 dark:disabled:bg-slate-900',
            // Error state
            hasError && 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-red-500/20',
            // Sizes & Typography
            size === 'sm' && 'text-xs sm:text-[13px] font-semibold py-2',
            size === 'md' && 'text-sm font-medium py-2.5',
            size === 'lg' && 'text-base font-medium py-3',
            // Radius variants
            variant === 'pill' ? 'rounded-full' : 'rounded-[var(--radius-md)]',
            // Responsive Left/Right Paddings (guarantee zero overlap with icons)
            leftIcon
              ? size === 'sm'
                ? '!pl-7.5 sm:!pl-8'
                : '!pl-8.5 sm:!pl-9'
              : size === 'sm'
              ? '!pl-2.5 sm:!pl-3'
              : '!pl-3 sm:!pl-3.5',
            size === 'sm' ? '!pr-7' : '!pr-8',
            className
          )}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                  className="bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]"
                >
                  {opt.label}
                </option>
              ))
            : children}
        </select>

        <div className="absolute right-2 sm:right-2.5 flex items-center pointer-events-none text-[var(--color-text-muted)] group-hover:text-[var(--color-text-secondary)] transition-colors shrink-0 z-10">
          {rightIcon ? (
            React.isValidElement(rightIcon) ? (
              React.cloneElement(rightIcon, {
                size: rightIcon.props.size || iconSize,
                className: cn('shrink-0', rightIcon.props.className),
              })
            ) : (
              rightIcon
            )
          ) : (
            <ChevronDown size={iconSize} className="shrink-0" />
          )}
        </div>
      </div>
    );
  }
);

Select.displayName = 'Select';
