import React from 'react';
import { cn } from './cn';

type CardPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl';
type CardTone = 'surface' | 'subtle' | 'onDark';
type CardRadius = 'md' | 'lg' | 'xl' | '2xl';

const PADDING: Record<CardPadding, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
  xl: 'p-6',
};

const RADIUS: Record<CardRadius, string> = {
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
};

const TONES: Record<CardTone, string> = {
  surface: 'bg-surface border border-line shadow-sm',
  subtle: 'bg-surface-subtle border border-line-subtle',
  onDark: 'bg-dark border border-line-dark shadow-lg',
};

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: CardPadding;
  tone?: CardTone;
  interactive?: boolean;
  radius?: CardRadius;
}

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  tone = 'surface',
  interactive = false,
  radius = 'xl',
  className,
  children,
  ...rest
}) => {
  return (
    <div
      className={cn(
        RADIUS[radius],
        TONES[tone],
        PADDING[padding],
        interactive && 'transition hover:border-accent hover:shadow-md',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
};
