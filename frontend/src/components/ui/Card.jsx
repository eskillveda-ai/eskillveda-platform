import React, { forwardRef } from 'react';
import { cn } from '../../lib/utils';

export const Card = forwardRef(
  ({ className, interactive = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-[var(--radius-xl)] shadow-sm transition-all duration-200 overflow-hidden',
          interactive &&
            'cursor-pointer hover:shadow-md hover:border-[var(--color-border-strong)] hover:-translate-y-0.5',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = 'Card';

export const CardHeader = ({ className, children, ...props }) => {
  return (
    <div className={cn('p-5 sm:p-6 border-b border-[var(--color-border-subtle)] flex flex-col gap-1.5', className)} {...props}>
      {children}
    </div>
  );
};

export const CardTitle = ({ className, children, as = 'h3', ...props }) => {
  const Component = as;
  return (
    <Component
      className={cn('text-lg sm:text-xl font-bold text-[var(--color-text-primary)] m-0 tracking-tight', className)}
      {...props}
    >
      {children}
    </Component>
  );
};

export const CardDescription = ({ className, children, ...props }) => {
  return (
    <p className={cn('text-sm text-[var(--color-text-muted)] m-0', className)} {...props}>
      {children}
    </p>
  );
};

export const CardContent = ({ className, children, ...props }) => {
  return (
    <div className={cn('p-5 sm:p-6 text-[var(--color-text-primary)]', className)} {...props}>
      {children}
    </div>
  );
};

export const CardFooter = ({ className, children, ...props }) => {
  return (
    <div
      className={cn(
        'p-5 sm:p-6 pt-0 border-t border-[var(--color-border-subtle)] mt-auto flex items-center justify-between',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
