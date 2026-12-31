import React from 'react';
import { X } from 'lucide-react';

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, subtitle, actionLabel, onAction }) => (
  <div className="flex items-end justify-between gap-4">
    <div className="min-w-0">
      <h2 className="font-display text-[24px] font-semibold leading-tight text-[var(--oria-text-primary)]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-0.5 text-[12.5px] text-[var(--oria-text-tertiary)] truncate">{subtitle}</p>
      )}
    </div>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-semibold text-[var(--oria-accent)] transition-opacity hover:opacity-80 cursor-pointer"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const NeumorphicButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}> = ({ children, onClick, variant = 'secondary', size = 'md', disabled = false, type = 'button', className = '' }) => {
  const heightCls = size === 'sm' ? 'min-h-[40px] px-4 text-[13px]' : 'min-h-[46px] px-5 text-[13.5px]';
  const variantCls =
    variant === 'primary'
      ? 'bg-[var(--oria-accent)] text-[var(--oria-on-accent)] shadow-md hover:brightness-105'
      : variant === 'danger'
        ? 'bg-[var(--oria-error-soft)] text-[var(--oria-error)] hover:brightness-95'
        : variant === 'ghost'
          ? 'bg-transparent text-[var(--oria-text-secondary)] hover:text-[var(--oria-text-primary)] hover:bg-[var(--oria-accent-soft)]'
          : 'oria-raised-sm text-[var(--oria-text-primary)] hover:brightness-[1.02]';

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed ${heightCls} ${variantCls} ${className}`}
    >
      {children}
    </button>
  );
};

export const NeumorphicIconButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick?: (e: React.MouseEvent) => void;
  active?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  title?: string;
}> = ({ icon, label, onClick, active = false, size = 'md', className = '', title }) => {
  const dim = size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-12 h-12' : 'w-11 h-11';
  return (
    <button
      type="button"
      aria-label={label}
      title={title || label}
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-full shrink-0 cursor-pointer oria-pressable ${dim} ${
        active
          ? 'oria-inset-sm text-[var(--oria-accent)] ring-1 ring-[var(--oria-accent)]/35'
          : 'oria-raised-sm text-[var(--oria-text-secondary)] hover:text-[var(--oria-accent)]'
      } ${className}`}
    >
      {icon}
    </button>
  );
};

export const NeumorphicToggle: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors oria-inset-sm ${
      checked ? 'ring-1 ring-[var(--oria-accent)]/40' : ''
    }`}
  >
    <span
      className={`inline-block h-6 w-6 transform rounded-full shadow-sm transition-transform duration-200 ${
        checked ? 'translate-x-6 bg-[var(--oria-accent)]' : 'translate-x-0 bg-[var(--oria-surface-elevated)]'
      }`}
    />
  </button>
);

export const NeumorphicProgressRing: React.FC<{
  progress: number;
  centerLabel: string;
  centerSublabel: string;
  size?: number;
}> = ({ progress, centerLabel, centerSublabel, size = 96 }) => {
  const clamped = Math.min(1, Math.max(0, progress));
  const stroke = 8;
  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);

  return (
    <div
      className="oria-inset relative flex shrink-0 items-center justify-center rounded-full"
      style={{ width: size, height: size }}
    >
      <svg width={size - 12} height={size - 12} className="-rotate-90">
        <circle
          cx={(size - 12) / 2}
          cy={(size - 12) / 2}
          r={radius}
          fill="none"
          stroke="var(--oria-divider)"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <circle
          cx={(size - 12) / 2}
          cy={(size - 12) / 2}
          r={radius}
          fill="none"
          stroke="var(--oria-accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[16px] font-bold tabular-nums text-[var(--oria-text-primary)] leading-none">
          {centerLabel}
        </span>
        <span className="mt-0.5 text-[10.5px] font-medium text-[var(--oria-text-tertiary)]">
          {centerSublabel}
        </span>
      </div>
    </div>
  );
};

export const NeumorphicSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidthClass = 'max-w-xl', children }) => {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-5"
      style={{ backgroundColor: 'var(--oria-scrim)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`animate-oria-sheet oria-raised-lg w-full ${maxWidthClass} max-h-[88vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] border border-[var(--oria-border-subtle)] overflow-hidden`}
      >
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div className="h-1.5 w-10 rounded-full bg-[var(--oria-divider)]" />
        </div>
        <div className="flex items-start justify-between gap-3 px-6 pt-4 pb-3 border-b border-[var(--oria-divider)]">
          <div className="min-w-0">
            <h3 className="font-display text-[24px] font-semibold leading-tight text-[var(--oria-text-primary)] truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 text-[12.5px] text-[var(--oria-text-tertiary)] truncate">{subtitle}</p>
            )}
          </div>
          <NeumorphicIconButton
            icon={<X className="w-4 h-4" />}
            label="Close"
            size="sm"
            onClick={onClose}
          />
        </div>
        <div className="overflow-y-auto px-6 py-5 flex-1">{children}</div>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, message, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
    <div className="oria-inset flex h-12 w-12 items-center justify-center rounded-full text-[var(--oria-accent)] mb-3">
      {icon}
    </div>
    <p className="text-[15px] font-semibold text-[var(--oria-text-primary)]">{title}</p>
    <p className="mt-1 max-w-xs text-[13px] text-[var(--oria-text-secondary)]">{message}</p>
    {actionLabel && onAction && (
      <div className="mt-4">
        <NeumorphicButton variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </NeumorphicButton>
      </div>
    )}
  </div>
);

export const ToastBanner: React.FC<{ message: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <div className="fixed bottom-24 lg:bottom-7 left-1/2 -translate-x-1/2 z-[60] pointer-events-none px-4 max-w-md w-full flex justify-center">
      <div className="animate-oria-fade oria-raised-lg rounded-full border border-[var(--oria-accent)]/35 px-5 py-2.5 text-[13px] font-medium text-[var(--oria-text-primary)] text-center">
        {message}
      </div>
    </div>
  );
};
