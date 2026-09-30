import React from 'react';
import { Copy, Check } from 'lucide-react';

/**
 * Reads a CSS custom property straight off the shadow host so previews stay
 * truthful even when the theme flips. The Kit renders inside the same shadow
 * root the tokens are defined in, so getComputedStyle resolves correctly.
 */
export function readTokenValue(varName: string): string {
  if (typeof window === 'undefined') return '';
  const host = document.getElementById('chrome-ds-re-root');
  if (!host) return '';
  return getComputedStyle(host).getPropertyValue(varName).trim();
}

export function toHex(value: string): string {
  const m = value.match(/#([0-9a-f]{3}|[0-9a-f]{6})/i);
  return m ? `#${m[1]}` : value;
}

export const useCopy = (timeout = 1500) => {
  const [copied, setCopied] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), timeout);
    return () => clearTimeout(t);
  }, [copied, timeout]);

  const copy = React.useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard blocked -- fall through, still show confirmation
    }
    setCopied(key);
  }, []);

  return { copied, copy };
};

export const CopyButton: React.FC<{
  value: string;
  copyKey: string;
  copied: string | null;
  onCopy: (key: string, text: string) => void;
  className?: string;
}> = ({ value, copyKey, copied, onCopy, className }) => (
  <button
    onClick={() => onCopy(copyKey, value)}
    title={`Copy ${value}`}
    className={
      className ??
      'p-1.5 text-fg-subtle hover:text-accent rounded-md hover:bg-surface-subtle transition ds-focusable flex-shrink-0'
    }
  >
    {copied === copyKey ? (
      <Check className="w-3.5 h-3.5 text-success" />
    ) : (
      <Copy className="w-3.5 h-3.5" />
    )}
  </button>
);
