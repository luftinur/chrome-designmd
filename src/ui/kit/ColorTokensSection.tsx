import React from 'react';
import { Copy, Check } from 'lucide-react';
import { cn, type Tone, readTokenValue, toHex } from '../primitives';

interface TokenDef {
  name: string;
  varName: string;
  usage?: string;
}

const SEMANTIC_GROUPS: Array<{ group: string; tokens: TokenDef[] }> = [
  {
    group: 'Background',
    tokens: [
      { name: 'bg-canvas', varName: '--ds-bg-canvas', usage: 'Panel body' },
      { name: 'bg-surface', varName: '--ds-bg-surface', usage: 'Cards, toolbars' },
      { name: 'bg-surface-subtle', varName: '--ds-bg-subtle', usage: 'Inset / empty' },
      { name: 'bg-surface-muted', varName: '--ds-bg-muted', usage: 'Tracks, hover' },
    ],
  },
  {
    group: 'Foreground',
    tokens: [
      { name: 'text-fg', varName: '--ds-fg-default', usage: 'Body text' },
      { name: 'text-fg-strong', varName: '--ds-fg-strong', usage: 'Headings' },
      { name: 'text-fg-muted', varName: '--ds-fg-muted', usage: 'Secondary text' },
      { name: 'text-fg-subtle', varName: '--ds-fg-subtle', usage: 'Placeholders' },
      { name: 'text-fg-on-accent', varName: '--ds-fg-on-accent', usage: 'On solid fills' },
    ],
  },
  {
    group: 'Border',
    tokens: [
      { name: 'border-line', varName: '--ds-border-default', usage: 'Default outline' },
      { name: 'border-line-subtle', varName: '--ds-border-subtle', usage: 'Hairline' },
      { name: 'border-line-strong', varName: '--ds-border-strong', usage: 'Inputs, hover' },
    ],
  },
  {
    group: 'Accent',
    tokens: [
      { name: 'bg-accent', varName: '--ds-accent', usage: 'Primary button' },
      { name: 'bg-accent-hover', varName: '--ds-accent-hover', usage: 'Hover' },
      { name: 'bg-accent-active', varName: '--ds-accent-active', usage: 'Pressed' },
      { name: 'bg-accent-subtle', varName: '--ds-accent-subtle', usage: 'Tinted alert' },
      { name: 'text-accent-fg', varName: '--ds-accent-fg', usage: 'Links' },
    ],
  },
];

const TONE_TOKENS: Array<{ tone: Tone; label: string; tokens: TokenDef[] }> = [
  {
    tone: 'success',
    label: 'Success',
    tokens: [
      { name: 'bg-success', varName: '--ds-success' },
      { name: 'bg-success-hover', varName: '--ds-success-hover' },
      { name: 'bg-success-subtle', varName: '--ds-success-subtle' },
      { name: 'text-success-fg', varName: '--ds-success-fg' },
      { name: 'border-success-border', varName: '--ds-success-border' },
    ],
  },
  {
    tone: 'danger',
    label: 'Danger',
    tokens: [
      { name: 'bg-danger', varName: '--ds-danger' },
      { name: 'bg-danger-hover', varName: '--ds-danger-hover' },
      { name: 'bg-danger-subtle', varName: '--ds-danger-subtle' },
      { name: 'text-danger-fg', varName: '--ds-danger-fg' },
      { name: 'border-danger-border', varName: '--ds-danger-border' },
    ],
  },
  {
    tone: 'warning',
    label: 'Warning',
    tokens: [
      { name: 'bg-warning', varName: '--ds-warning' },
      { name: 'bg-warning-hover', varName: '--ds-warning-hover' },
      { name: 'bg-warning-subtle', varName: '--ds-warning-subtle' },
      { name: 'text-warning-fg', varName: '--ds-warning-fg' },
      { name: 'border-warning-border', varName: '--ds-warning-border' },
    ],
  },
  {
    tone: 'info',
    label: 'Info',
    tokens: [
      { name: 'bg-info', varName: '--ds-info' },
      { name: 'bg-info-hover', varName: '--ds-info-hover' },
      { name: 'bg-info-subtle', varName: '--ds-info-subtle' },
      { name: 'text-info-fg', varName: '--ds-info-fg' },
      { name: 'border-info-border', varName: '--ds-info-border' },
    ],
  },
];

const RAMPS: Array<{ name: string; prefix: string; steps: number[] }> = [
  { name: 'brand', prefix: '--ds-brand-', steps: [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] },
  { name: 'neutral', prefix: '--ds-neutral-', steps: [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] },
  { name: 'success', prefix: '--ds-success-', steps: [50, 100, 200, 400, 500, 600, 700, 800, 900] },
  { name: 'danger', prefix: '--ds-danger-', steps: [50, 100, 200, 400, 500, 600, 700, 800, 900] },
  { name: 'warning', prefix: '--ds-warning-', steps: [50, 100, 200, 500, 600, 700, 800, 900] },
  { name: 'info', prefix: '--ds-info-', steps: [50, 100, 200, 500, 600, 700, 800, 900] },
];

const Swatch: React.FC<{
  varName: string;
  label: string;
  detail?: string;
  tokenName?: string;
  onCopy: (key: string, text: string) => void;
  copied: string | null;
}> = ({ varName, label, detail, tokenName, onCopy, copied }) => {
  const key = varName;
  const raw = readTokenValue(varName);
  return (
    <div
      className={cn(
        'group flex items-center gap-2 p-2 rounded-lg border border-line bg-surface hover:border-accent transition'
      )}
    >
      <div
        className="w-9 h-9 rounded-md border border-line shadow-xs flex-shrink-0"
        style={{ backgroundColor: `var(${varName})` }}
      />
      <div className="min-w-0 flex-1">
        <div className="text-2xs font-semibold text-fg truncate">{label}</div>
        <div className="text-2xs font-mono text-fg-subtle truncate">
          {raw ? toHex(raw) || raw : '—'}
        </div>
        {tokenName && (
          <div className="text-2xs font-mono text-accent-fg truncate">{tokenName}</div>
        )}
        {detail && <div className="text-2xs text-fg-subtle truncate">{detail}</div>}
      </div>
      <button
        onClick={() => onCopy(key, raw ? toHex(raw) : varName)}
        title={`Copy ${label}`}
        className="p-1 text-fg-subtle opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-accent rounded ds-focusable transition flex-shrink-0"
      >
        {copied === key ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
};

export const ColorTokensSection: React.FC<{
  onCopy: (key: string, text: string) => void;
  copied: string | null;
}> = ({ onCopy, copied }) => {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <h4 className="text-2xs font-bold text-fg-muted uppercase tracking-wider">
          Semantic Tokens — theme aware
        </h4>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {SEMANTIC_GROUPS.map((g) => (
            <div key={g.group} className="space-y-1.5">
              <div className="text-2xs font-semibold text-fg-subtle">{g.group}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {g.tokens.map((t) => (
                  <Swatch
                    key={t.varName}
                    varName={t.varName}
                    label={t.name}
                    detail={t.usage}
                    onCopy={onCopy}
                    copied={copied}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-2xs font-bold text-fg-muted uppercase tracking-wider">
          Status Tones — solid / hover / subtle / fg / border
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {TONE_TOKENS.map((t) => (
            <div key={t.tone} className="space-y-1.5">
              <div className="text-2xs font-semibold text-fg-subtle">{t.label}</div>
              <div className="space-y-1.5">
                {t.tokens.map((tok) => (
                  <Swatch
                    key={tok.varName}
                    varName={tok.varName}
                    label={tok.name}
                    onCopy={onCopy}
                    copied={copied}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-2xs font-bold text-fg-muted uppercase tracking-wider">
          Primitive Ramps — do not reference directly
        </h4>
        {RAMPS.map((ramp) => (
          <div key={ramp.name} className="space-y-1">
            <div className="text-2xs font-semibold text-fg-subtle">--ds-{ramp.name}-*</div>
            <div className="grid grid-cols-6 sm:grid-cols-11 gap-1">
              {ramp.steps.map((step) => {
                const varName = `${ramp.prefix}${step}`;
                return (
                  <button
                    key={step}
                    onClick={() => onCopy(varName, toHex(readTokenValue(varName)))}
                    title={`${ramp.name}-${step}`}
                    className="h-9 rounded-md border border-line shadow-xs hover:scale-105 transition ds-focusable flex flex-col items-center justify-end pb-0.5"
                    style={{ backgroundColor: `var(${varName})` }}
                  >
                    <span className="text-[9px] font-mono text-fg bg-surface-subtle rounded px-0.5">
                      {step}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
