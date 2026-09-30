import React from 'react';
import { cn } from './cn';

interface SectionHeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children?: React.ReactNode;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({ className, children, ...rest }) => (
  <h3
    className={cn('text-xs font-bold text-fg uppercase tracking-wider', className)}
    {...rest}
  >
    {children}
  </h3>
);

export const MetaText: React.FC<React.HTMLAttributes<HTMLSpanElement>> = ({
  className,
  children,
  ...rest
}) => (
  <span className={cn('text-2xs font-mono text-fg-muted', className)} {...rest}>
    {children}
  </span>
);

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  className,
  children,
  ...rest
}) => (
  <div
    className={cn(
      'p-8 text-center rounded-2xl border border-line bg-surface-subtle text-fg-muted text-xs space-y-1',
      className
    )}
    {...rest}
  >
    {title && <div className="font-semibold text-fg">{title}</div>}
    {description && <div>{description}</div>}
    {children}
  </div>
);
