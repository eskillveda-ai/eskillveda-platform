/* eslint-disable react-refresh/only-export-components */
import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export const buttonVariants = {
  primary:
    'bg-[#0c53a0] text-white hover:bg-[#0a4484] active:bg-[#08396d] shadow-sm hover:shadow-md border border-transparent',
  secondary:
    'bg-[#eff6fc] text-[#0c53a0] border border-[#bfdcf5] hover:bg-[#0c53a0] hover:text-white dark:bg-slate-900 dark:text-sky-300 dark:border-slate-700 dark:hover:bg-sky-500/20 dark:hover:text-white shadow-xs',
  outline:
    'bg-transparent text-[#0c53a0] border border-[#0c53a0] hover:bg-[#0c53a0] hover:text-white dark:text-sky-400 dark:border-sky-500/60 dark:hover:bg-sky-500/20 dark:hover:text-sky-200',
  ghost:
    'bg-transparent text-[var(--color-text-primary)] hover:bg-[#0c53a0]/10 hover:text-[#0c53a0] dark:text-slate-200 dark:hover:bg-sky-500/15 dark:hover:text-sky-300 border border-transparent',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-sm border border-transparent',
  accent:
    'bg-[#fcd00f] text-slate-950 font-bold hover:bg-[#e6bd05] active:bg-[#c9a400] shadow-sm border border-transparent',
  gradient:
    'bg-gradient-to-r from-[#0c53a0] to-[#1b74cb] text-white hover:opacity-95 shadow-md border border-transparent',
};

export const buttonSizes = {
  sm: 'h-8.5 px-3.5 text-xs sm:text-[13px] gap-1.5',
  md: 'h-10 px-4.5 text-sm gap-2',
  lg: 'h-11.5 px-6 text-base gap-2.5',
  icon: 'h-9.5 w-9.5 p-0 justify-center',
};

export const Button = forwardRef(
  (
    {
      children,
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled = false,
      leftIcon,
      rightIcon,
      asChild = false,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const baseClasses =
      'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 font-semibold rounded-[var(--radius-md)] transition-all duration-150 select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#0c53a0] focus-visible:outline-offset-2 active:scale-[0.98] leading-none';

    const computedClassName = cn(
      baseClasses,
      buttonVariants[variant] || buttonVariants.primary,
      buttonSizes[size] || buttonSizes.md,
      className
    );

    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        className: cn(computedClassName, children.props.className),
        ref,
        ...props,
      });
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={computedClassName}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="animate-spin text-current shrink-0" size={size === 'sm' ? 15 : size === 'lg' ? 22 : 18} />
        ) : (
          leftIcon && <span className="shrink-0 inline-flex items-center justify-center">{leftIcon}</span>
        )}
        <span className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0">
          {children}
        </span>
        {!isLoading && rightIcon && (
          <span className="shrink-0 inline-flex items-center justify-center">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
