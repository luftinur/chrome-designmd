import React from 'react';
import { cn, type Tone } from './cn';

interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  tone?: 'current' | Tone;
}

const SIZES = {
  xs: 'w-3 h-3 border-2',
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-[3px]',
  lg: 'w-9 h-9 border-4',
};

const TONE_CLASSES: Record<'current' | Tone, string> = {
  current: 'border-current',
  neutral: 'border-line-strong border-t-transparent',
  accent: 'border-accent border-t-transparent',
  success: 'border-success border-t-transparent',
  danger: 'border-danger border-t-transparent',
  warning: 'border-warning border-t-transparent',
  info: 'border-info border-t-transparent',
};

export const Spinner: React.FC<SpinnerProps> = ({ size = 'sm', tone = 'current', className, ...rest }) => (
  <span
    role="status"
    aria-label="Loading"
    className={cn(
      'inline-block rounded-full animate-spin flex-shrink-0',
      SIZES[size],
      TONE_CLASSES[tone],
      className
    )}
    {...rest}
  />
);

interface ProgressBarProps {
  value: number;
  tone?: Tone;
  size?: 'sm' | 'md';
  className?: string;
  label?: string;
}

const FILL_TONES: Record<Tone, string> = {
  neutral: 'bg-fg-muted',
  accent: 'bg-accent',
  success: 'bg-success',
  danger: 'bg-danger',
  warning: 'bg-warning',
  info: 'bg-info',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  tone = 'accent',
  size = 'md',
  className,
  label,
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn(
        'w-full overflow-hidden rounded-full bg-surface-muted',
        size === 'sm' ? 'h-1.5' : 'h-2.5',
        className
      )}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-700 ease-out', FILL_TONES[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};
