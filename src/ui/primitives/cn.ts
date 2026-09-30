import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export type Tone = 'neutral' | 'accent' | 'success' | 'danger' | 'warning' | 'info';

export type Size = 'sm' | 'md' | 'lg';
