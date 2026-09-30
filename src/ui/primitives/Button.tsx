import React from 'react';
import { cn } from './cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'onDark';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonState = 'default' | 'hover' | 'active' | 'focus' | 'disabled';

export const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'text-2xs px-2 py-1 gap-1',
  md: 'text-xs px-2.5 py-1.5 gap-1.5',
  lg: 'text-sm px-5 py-3 gap-2',
};

const INERT = 'pointer-events-none opacity-50';
const FOCUS = 'ds-focusable outline outline-2 outline-accent outline-offset-2';

/**
 * Static class table for every variant x state pair.
 * `default` carries the real :hover / :active pseudo-classes used at runtime.
 * The remaining states are resolved styles, so the Kit can render each one
 * frozen without needing a live pointer or keyboard.
 */
export const BUTTON_VARIANTS: Record<ButtonVariant, Record<ButtonState, string>> = {
  primary: {
    default: 'bg-accent text-fg-on-accent shadow-sm hover:bg-accent-hover active:bg-accent-active',
    hover: 'bg-accent-hover text-fg-on-accent shadow-sm',
    active: 'bg-accent-active text-fg-on-accent shadow-xs',
    focus: `bg-accent text-fg-on-accent shadow-sm ${FOCUS}`,
    disabled: `bg-accent text-fg-on-accent shadow-sm ${INERT}`,
  },
  secondary: {
    default: 'bg-success text-fg-on-accent shadow-sm hover:bg-success-hover active:bg-success-hover',
    hover: 'bg-success-hover text-fg-on-accent shadow-sm',
    active: 'bg-success-hover text-fg-on-accent shadow-xs',
    focus: `bg-success text-fg-on-accent shadow-sm ${FOCUS}`,
    disabled: `bg-success text-fg-on-accent shadow-sm ${INERT}`,
  },
  outline: {
    default:
      'bg-surface border border-line-strong text-fg shadow-sm hover:border-accent hover:text-accent active:bg-accent-subtle',
    hover: 'bg-surface border border-accent text-accent shadow-sm',
    active: 'bg-accent-subtle border border-accent text-accent-on-subtle shadow-xs',
    focus: `bg-surface border border-accent text-accent shadow-sm ${FOCUS}`,
    disabled: `bg-surface border border-line-strong text-fg-muted shadow-sm ${INERT}`,
  },
  ghost: {
    default: 'bg-transparent text-fg hover:bg-surface-muted active:bg-surface-muted',
    hover: 'bg-surface-muted text-fg-strong',
    active: 'bg-surface-muted text-fg-strong',
    focus: `bg-surface text-fg ${FOCUS}`,
    disabled: `bg-transparent text-fg-subtle ${INERT}`,
  },
  danger: {
    default: 'bg-danger text-fg-on-accent shadow-sm hover:bg-danger-hover active:bg-danger-hover',
    hover: 'bg-danger-hover text-fg-on-accent shadow-sm',
    active: 'bg-danger-hover text-fg-on-accent shadow-xs',
    focus: `bg-danger text-fg-on-accent shadow-sm ${FOCUS}`,
    disabled: `bg-danger text-fg-on-accent shadow-sm ${INERT}`,
  },
  onDark: {
    default:
      'bg-dark-muted border border-line-dark text-on-dark hover:bg-dark-track hover:border-accent-dark active:bg-dark-track',
    hover: 'bg-dark-track border border-accent-dark text-on-dark',
    active: 'bg-dark-track border border-accent-dark text-on-dark',
    focus: `bg-dark-muted border border-accent-dark text-on-dark ${FOCUS}`,
    disabled: `bg-dark-muted border border-line-dark text-on-dark-muted ${INERT}`,
  },
};

export const BUTTON_BASE =
  'inline-flex items-center justify-center rounded-lg font-semibold whitespace-nowrap select-none ' +
  'transition-colors duration-150 ds-focusable disabled:opacity-50 disabled:pointer-events-none';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  iconLeft,
  iconRight,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        BUTTON_BASE,
        BUTTON_SIZES[size],
        BUTTON_VARIANTS[variant].default,
        fullWidth && 'w-full',
        className
      )}
      {...rest}
    >
      {loading && (
        <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin flex-shrink-0" />
      )}
      {!loading && iconLeft}
      {children}
      {!loading && iconRight}
    </button>
  );
};
