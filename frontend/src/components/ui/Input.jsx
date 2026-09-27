import React, { forwardRef, useId } from 'react';
import { cn } from '../../lib/utils';

export const Input = forwardRef(
  ({ className, type = 'text', hasError = false, leftIcon, rightIcon, ...props }, ref) => {
    return (
      <div className="relative flex items-center w-full">
        {leftIcon && (
          <div className="absolute left-3.5 text-[var(--color-text-muted)] pointer-events-none flex items-center">
            {leftIcon}
          </div>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            'w-full bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] border rounded-[var(--radius-md)] px-4 py-2.5 text-sm sm:text-[15px] transition-colors duration-150',
            'border-[var(--color-border-subtle)] hover:border-[var(--color-border-default)]',
            'focus:outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)]',
            'placeholder:text-[var(--color-text-muted)]',
            'disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100 dark:disabled:bg-slate-900',
            hasError && 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-red-500/20',
            leftIcon && 'pl-11',
            rightIcon && 'pr-11',
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3.5 text-[var(--color-text-muted)] flex items-center">
            {rightIcon}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export const FormField = ({
  label,
  error,
  helperText,
  required = false,
  id,
  children,
  className,
}) => {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const errorId = `${fieldId}-error`;
  const helperId = `${fieldId}-helper`;

  return (
    <div className={cn('flex flex-col gap-1.5 w-full', className)}>
      {label && (
        <label
          htmlFor={fieldId}
          className="text-xs sm:text-[13px] font-semibold tracking-wide text-[var(--color-text-secondary)] select-none uppercase"
        >
          {label}
          {required && <span className="text-[var(--color-error)] ml-1">*</span>}
        </label>
      )}

      {React.isValidElement(children)
        ? React.cloneElement(children, {
            id: fieldId,
            hasError: Boolean(error),
            'aria-invalid': Boolean(error),
            'aria-describedby': error ? errorId : helperText ? helperId : undefined,
          })
        : children}

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-[var(--color-error)] font-medium mt-0.5">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-[var(--color-text-muted)] mt-0.5">
          {helperText}
        </p>
      ) : null}
    </div>
  );
};
