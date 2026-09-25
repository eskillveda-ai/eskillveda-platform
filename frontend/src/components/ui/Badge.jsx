/* eslint-disable react-refresh/only-export-components */
import React from 'react';
import { cn } from '../../lib/utils';

export const badgeVariants = {
  default:
    'bg-[var(--color-primary-subtle)] text-[var(--color-primary)] dark:bg-sky-500/20 dark:text-sky-300 border border-transparent',
  pro: 'bg-[#fcd00f] text-slate-950 font-bold shadow-xs border-transparent',
  ai: 'bg-gradient-to-r from-[#0c53a0] to-[#1b74cb] text-white font-semibold shadow-xs border-transparent',
  gradient:
    'bg-gradient-to-r from-[#0c53a0] via-[#0284c7] to-[#fcd00f] text-white font-extrabold shadow-md border border-white/30 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]',
  success:
    'bg-[var(--color-success-bg)] text-[var(--color-success-text)] border border-[var(--color-success)]/20',
  warning:
    'bg-[var(--color-warning-bg)] text-[var(--color-warning-text)] border border-[var(--color-warning)]/20',
  danger:
    'bg-[var(--color-error-bg)] text-[var(--color-error-text)] border border-[var(--color-error)]/20',
  outline:
    'bg-transparent text-[var(--color-text-secondary)] dark:text-slate-300 border border-[var(--color-border-default)] dark:border-slate-700',
};

export const badgeSizes = {
  sm: 'px-2 py-0.5 text-[11px] font-medium tracking-wide',
  md: 'px-2.5 py-1 text-xs font-semibold tracking-wide',
};

export const Badge = ({
  children,
  className,
  variant = 'default',
  size = 'sm',
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full uppercase select-none transition-colors',
        badgeVariants[variant] || badgeVariants.default,
        badgeSizes[size] || badgeSizes.sm,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
