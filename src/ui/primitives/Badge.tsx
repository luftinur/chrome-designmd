import React from 'react';
import { cn, type Tone } from './cn';

export type BadgeStyle = 'solid' | 'subtle' | 'outline';
export type BadgeShape = 'rounded' | 'pill';
export type BadgeSize = 'sm' | 'md';

/**
 * Tone -> classes per style. `solid` uses the raw status color with on-color
 * text, `subtle` uses the tinted background pair, `outline` is border-only.
 */
export const BADGE_TONES: Record<Tone, Record<BadgeStyle, string>> = {
  neutral: {
    solid: 'bg-surface-muted text-fg border border-line-strong',
    subtle: 'bg-surface-subtle text-fg-muted border border-line-subtle',
    outline: 'bg-transparent text-fg-muted border border-line-strong',
  },
  accent: {
    solid: 'bg-accent text-fg-on-accent border border-transparent',
    subtle: 'bg-accent-subtle text-accent-on-subtle border border-accent-border',
    outline: 'bg-transparent text-accent-fg border border-accent-border',
  },
  success: {
    solid: 'bg-success text-fg-on-accent border border-transparent',
    subtle: 'bg-success-subtle text-success-on-subtle border border-success-border',
    outline: 'bg-transparent text-success-fg border border-success-border',
  },
  danger: {
    solid: 'bg-danger text-fg-on-accent border border-transparent',
    subtle: 'bg-danger-subtle text-danger-on-subtle border border-danger-border',
    outline: 'bg-transparent text-danger-fg border border-danger-border',
  },
  warning: {
    solid: 'bg-warning text-fg-on-accent border border-transparent',
    subtle: 'bg-warning-subtle text-warning-on-subtle border border-warning-border',
    outline: 'bg-transparent text-warning-fg border border-warning-border',
  },
  info: {
    solid: 'bg-info text-fg-on-accent border border-transparent',
    subtle: 'bg-info-subtle text-info-on-subtle border border-info-border',
    outline: 'bg-transparent text-info-fg border border-info-border',
  },
};

const BADGE_SHAPES: Record<BadgeShape, string> = {
  rounded: 'rounded-md',
  pill: 'rounded-full',
};

const BADGE_SIZES: Record<BadgeSize, string> = {
  sm: 'text-2xs px-1.5 py-0.5 gap-1',
  md: 'text-xs px-2 py-0.5 gap-1.5',
};

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  style_?: BadgeStyle;
  shape?: BadgeShape;
  size?: BadgeSize;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  style_ = 'subtle',
  shape = 'pill',
  size = 'md',
  icon,
  className,
  children,
  ...rest
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium whitespace-nowrap leading-none',
        BADGE_SIZES[size],
        BADGE_SHAPES[shape],
        BADGE_TONES[tone][style_],
        className
      )}
      {...rest}
    >
      {icon}
      {children}
    </span>
  );
};
