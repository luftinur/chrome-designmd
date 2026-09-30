import React from 'react';
import { cn, readTokenValue } from '../primitives';

const SPACING = [1, 2, 3, 4, 5, 6, 8];
const RADII = [
  { name: 'none', varName: '--ds-radius-none' },
  { name: 'sm', varName: '--ds-radius-sm' },
  { name: 'md', varName: '--ds-radius-md' },
  { name: 'lg', varName: '--ds-radius-lg' },
  { name: 'xl', varName: '--ds-radius-xl' },
  { name: '2xl', varName: '--ds-radius-2xl' },
  { name: '3xl', varName: '--ds-radius-3xl' },
  { name: 'full', varName: '--ds-radius-full' },
];
const SHADOWS = [
  { name: 'xs', varName: '--ds-shadow-xs' },
  { name: 'sm', varName: '--ds-shadow-sm' },
  { name: 'md', varName: '--ds-shadow-md' },
  { name: 'lg', varName: '--ds-shadow-lg' },
  { name: 'panel', varName: '--ds-shadow-panel' },
];
const TYPE_SCALE = [
  { name: '2xs', varName: '--ds-text-2xs' },
  { name: 'xs', varName: '--ds-text-xs' },
  { name: 'sm', varName: '--ds-text-sm' },
  { name: 'base', varName: '--ds-text-base' },
  { name: 'lg', varName: '--ds-text-lg' },
  { name: 'xl', varName: '--ds-text-xl' },
  { name: '2xl', varName: '--ds-text-2xl' },
];
const WEIGHTS = [
  { name: 'normal', varName: '--ds-weight-normal', value: 400 },
  { name: 'medium', varName: '--ds-weight-medium', value: 500 },
  { name: 'semibold', varName: '--ds-weight-semibold', value: 600 },
  { name: 'bold', varName: '--ds-weight-bold', value: 700 },
  { name: 'black', varName: '--ds-weight-black', value: 900 },
];

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-2.5">
    <h3 className="text-xs font-bold text-fg uppercase tracking-wider">{title}</h3>
    {children}
  </section>
);

const Frame: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn('rounded-xl border border-line bg-surface p-3', className)}>{children}</div>
);

const ValueLine: React.FC<{ varName: string; name: string }> = ({ varName, name }) => (
  <div className="flex items-baseline justify-between gap-2 text-2xs font-mono">
    <span className="text-accent-fg truncate">{name}</span>
    <span className="text-fg-subtle truncate">{readTokenValue(varName)}</span>
  </div>
);

export const FoundationsSection: React.FC = () => (
  <div className="space-y-6">
    <Section title="Type Scale">
      <Frame>
        <div className="divide-y divide-line-subtle">
          {TYPE_SCALE.map((t) => (
            <div key={t.varName} className="py-2 first:pt-0 last:pb-0">
              <ValueLine varName={t.varName} name={`text-${t.name}`} />
              <div
                className="text-fg truncate mt-0.5"
                style={{ fontSize: `var(${t.varName})` }}
              >
                The quick brown fox jumps
              </div>
            </div>
          ))}
        </div>
      </Frame>
    </Section>

    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <Section title="Font Weight">
        <Frame>
          <div className="space-y-1.5">
            {WEIGHTS.map((w) => (
              <div key={w.varName} className="flex items-center justify-between gap-2">
                <span className="text-fg" style={{ fontWeight: w.value }}>
                  {w.name} — {w.value}
                </span>
                <span className="text-2xs font-mono text-fg-subtle">
                  {readTokenValue(w.varName)}
                </span>
              </div>
            ))}
          </div>
        </Frame>
      </Section>

      <Section title="Spacing">
        <Frame>
          <div className="space-y-1.5">
            {SPACING.map((s) => (
              <div key={s} className="flex items-center gap-2">
                <span className="w-14 shrink-0 text-2xs font-mono text-fg-muted">
                  space-{s}
                </span>
                <div
                  className="h-3.5 rounded-sm bg-accent flex-shrink-0"
                  style={{ width: `var(--ds-space-${s})` }}
                />
                <span className="text-2xs font-mono text-fg-subtle">
                  {readTokenValue(`--ds-space-${s}`)}
                </span>
              </div>
            ))}
          </div>
        </Frame>
      </Section>

      <Section title="Radius">
        <Frame>
          <div className="grid grid-cols-4 gap-2">
            {RADII.map((r) => (
              <div key={r.varName} className="text-center space-y-1">
                <div
                  className="h-10 w-full border-2 border-accent bg-accent-subtle"
                  style={{ borderRadius: `var(${r.varName})` }}
                />
                <div className="text-2xs font-mono text-fg-muted truncate">{r.name}</div>
              </div>
            ))}
          </div>
        </Frame>
      </Section>

      <Section title="Elevation">
        <Frame>
          <div className="grid grid-cols-3 gap-3">
            {SHADOWS.map((s) => (
              <div key={s.varName} className="text-center space-y-1.5">
                <div
                  className="h-10 w-full rounded-lg bg-surface border border-line-subtle"
                  style={{ boxShadow: `var(${s.varName})` }}
                />
                <div className="text-2xs font-mono text-fg-muted">{s.name}</div>
              </div>
            ))}
          </div>
        </Frame>
      </Section>
    </div>

    <Section title="Font Family">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Frame>
          <div className="text-2xs font-mono text-fg-muted mb-1">--ds-font-sans</div>
          <div className="text-base text-fg" style={{ fontFamily: 'var(--ds-font-sans)' }}>
            Design System Reverse Engineer
          </div>
        </Frame>
        <Frame>
          <div className="text-2xs font-mono text-fg-muted mb-1">--ds-font-mono</div>
          <div
            className="text-base text-fg"
            style={{ fontFamily: 'var(--ds-font-mono)' }}
          >
            const token = &apos;--ds-accent&apos;
          </div>
        </Frame>
      </div>
    </Section>
  </div>
);
