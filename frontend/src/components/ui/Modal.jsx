import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Modal = ({
  isOpen,
  onClose,
  children,
  className,
  size = 'md',
  showCloseButton = true,
}) => {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose?.();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-[95vw] h-[90vh]',
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[var(--color-bg-overlay)] backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog Window */}
      <div
        ref={modalRef}
        className={cn(
          'relative w-full max-h-[min(88dvh,calc(100vh-2.5rem))] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-[var(--radius-xl)] shadow-xl z-10 overflow-hidden flex flex-col',
          'transition-all transform scale-100',
          sizeClasses[size] || sizeClasses.md,
          className
        )}
      >
        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-4 right-4 z-20 p-1.5 rounded-full text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] cursor-pointer"
          >
            <X size={18} />
          </button>
        )}
        {children}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export const ModalHeader = ({ className, children, ...props }) => {
  return (
    <div
      className={cn('p-6 pb-3 border-b border-[var(--color-border-subtle)] flex flex-col gap-1 shrink-0', className)}
      {...props}
    >
      {children}
    </div>
  );
};

export const ModalTitle = ({ className, children, ...props }) => {
  return (
    <h2
      className={cn('text-xl font-bold text-[var(--color-text-primary)] m-0 tracking-tight', className)}
      {...props}
    >
      {children}
    </h2>
  );
};

export const ModalDescription = ({ className, children, ...props }) => {
  return (
    <p className={cn('text-sm text-[var(--color-text-muted)] m-0', className)} {...props}>
      {children}
    </p>
  );
};

export const ModalContent = ({ className, children, ...props }) => {
  return (
    <div className={cn('p-6 text-[var(--color-text-primary)] overflow-y-auto flex-1 min-h-0', className)} {...props}>
      {children}
    </div>
  );
};

export const ModalBody = ModalContent;

export const ModalFooter = ({ className, children, ...props }) => {
  return (
    <div
      className={cn(
        'p-6 pt-3 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]/50 flex items-center justify-end gap-3 shrink-0',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
