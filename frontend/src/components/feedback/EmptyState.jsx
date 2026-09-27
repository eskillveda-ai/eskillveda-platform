import React from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

export const EmptyState = ({
  icon,
  title = 'No items found',
  description = 'There is currently nothing to display here.',
  actionLabel,
  onAction,
  actionVariant = 'primary',
  children,
  className,
  ...props
}) => {
  const StateIcon = icon || Sparkles;
  return (
    <div
      role="region"
      aria-label={title}
      className={cn(
        'w-full py-16 px-6 rounded-2xl bg-bg-card border border-border-subtle text-center flex flex-col items-center justify-center space-y-4 max-w-md mx-auto shadow-xs',
        className
      )}
      {...props}
    >
      <div className="w-14 h-14 rounded-2xl bg-brand-blue-500/10 border border-brand-blue-500/20 text-brand-blue-500 flex items-center justify-center">
        <StateIcon size={26} />
      </div>

      <div className="space-y-1.5 max-w-sm">
        <h3 className="text-base sm:text-lg font-bold text-text-primary tracking-tight">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
          {description}
        </p>
      </div>

      {actionLabel && onAction && (
        <div className="pt-2">
          <Button variant={actionVariant} size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}

      {children}
    </div>
  );
};

export default EmptyState;
