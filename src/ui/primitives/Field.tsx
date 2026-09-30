import React from 'react';
import { cn } from './cn';

const FIELD_BASE =
  'w-full rounded-md border border-line-strong bg-surface text-fg text-xs ' +
  'placeholder:text-fg-subtle transition-colors ds-focusable ' +
  'disabled:bg-surface-subtle disabled:text-fg-subtle disabled:cursor-not-allowed';

interface FieldWrapperProps {
  label?: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}

export const FieldWrapper: React.FC<FieldWrapperProps> = ({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}) => (
  <div className={cn('space-y-1', className)}>
    {label && (
      <label
        htmlFor={htmlFor}
        className="block text-2xs font-semibold uppercase tracking-wider text-fg-muted"
      >
        {label}
      </label>
    )}
    {children}
    {error ? (
      <p className="text-2xs text-danger-fg">{error}</p>
    ) : hint ? (
      <p className="text-2xs text-fg-subtle">{hint}</p>
    ) : null}
  </div>
);

export const inputStateClasses = (invalid = false, disabled = false) =>
  cn(
    FIELD_BASE,
    invalid && !disabled && 'border-danger focus-visible:border-danger',
    !invalid && !disabled && 'hover:border-fg-subtle'
  );

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input: React.FC<InputProps> = ({ invalid, className, ...rest }) => (
  <input
    className={cn(inputStateClasses(invalid, rest.disabled), 'px-2.5 py-1.5', className)}
    aria-invalid={invalid || undefined}
    {...rest}
  />
);

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const Textarea: React.FC<TextareaProps> = ({ invalid, className, ...rest }) => (
  <textarea
    className={cn(
      inputStateClasses(invalid, rest.disabled),
      'p-3 font-mono leading-relaxed resize-none ds-scrollbar',
      className
    )}
    aria-invalid={invalid || undefined}
    {...rest}
  />
);

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
  tone?: 'surface' | 'onDark';
}

export const Select: React.FC<SelectProps> = ({ invalid, tone = 'surface', className, ...rest }) => (
  <select
    className={cn(
      'w-full rounded-md border px-2 py-1.5 text-xs transition-colors ds-focusable disabled:cursor-not-allowed',
      tone === 'onDark'
        ? 'bg-dark-muted border-line-dark text-on-dark hover:border-accent-dark'
        : cn(
            inputStateClasses(invalid, rest.disabled),
            'pr-6 cursor-pointer appearance-none'
          ),
      className
    )}
    aria-invalid={invalid || undefined}
    {...rest}
  />
);
