import React from 'react';
import { cn } from './cn';

interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  mono?: boolean;
}

export const Tag: React.FC<TagProps> = ({ mono = true, className, children, ...rest }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center text-2xs px-2 py-0.5 rounded border border-line bg-surface-subtle text-fg-muted',
        mono && 'font-mono',
        className
      )}
      {...rest}
    >
      {children}
    </span>
  );
};
