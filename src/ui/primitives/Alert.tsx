import React from 'react';
import { cn, type Tone } from './cn';
import { Spinner } from './Feedback';

const TONES: Record<Tone, string> = {
  neutral: 'bg-surface-subtle border-line text-fg',
  accent: 'bg-accent-subtle border-accent-border text-accent-on-subtle',
  success: 'bg-success-subtle border-success-border text-success-on-subtle',
  danger: 'bg-danger-subtle border-danger-border text-danger-on-subtle',
  warning: 'bg-warning-subtle border-warning-border text-warning-on-subtle',
  info: 'bg-info-subtle border-info-border text-info-on-subtle',
};

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: Tone;
  title?: string;
  icon?: React.ReactNode;
  busy?: boolean;
}

export const Alert: React.FC<AlertProps> = ({
  tone = 'accent',
  title,
  icon,
  busy = false,
  className,
  children,
  ...rest
}) => (
  <div
    role="status"
    className={cn(
      'flex items-start gap-2 rounded-xl border p-3 text-xs',
      TONES[tone],
      busy && 'animate-pulse',
      className
    )}
    {...rest}
  >
    {busy ? <Spinner size="xs" className="mt-0.5" /> : icon}
    <div className="min-w-0 space-y-0.5">
      {title && <div className="font-semibold">{title}</div>}
      {children && <div className="truncate leading-relaxed">{children}</div>}
    </div>
  </div>
);
