import React from 'react';
import {
  cn,
  BUTTON_VARIANTS,
  BADGE_TONES,
  type ButtonVariant,
  type ButtonState,
  type BadgeStyle,
  type Tone,
} from '../primitives';

/**
 * The matrices below render the real primitive class strings, and both grid
 * axes are derived from the canonical tables' keys. That way a variant, state,
 * or tone added to primitives/Button.tsx or Badge.tsx shows up here without a
 * second list to update -- and can never drift from what actually renders.
 */
const BUTTON_VARIANT_NAMES = Object.keys(BUTTON_VARIANTS) as ButtonVariant[];
const BUTTON_STATES = Object.keys(BUTTON_VARIANTS.primary) as ButtonState[];
const TONES = Object.keys(BADGE_TONES) as Tone[];
const BADGE_STYLES = Object.keys(BADGE_TONES.neutral) as BadgeStyle[];

const Section: React.FC<{ title: string; note?: string; children: React.ReactNode }> = ({
  title,
  note,
  children,
}) => (
  <section className="space-y-2.5">
    <div className="flex items-baseline gap-2">
      <h3 className="text-xs font-bold text-fg uppercase tracking-wider">{title}</h3>
      {note && <span className="text-2xs text-fg-subtle">{note}</span>}
    </div>
    {children}
  </section>
);

const Frame: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn('rounded-xl border border-line bg-surface p-3', className)}>{children}</div>
);

export const ComponentSection: React.FC = () => (
  <div className="space-y-6">
    <Section title="Button" note="variant x state — frozen, hover on the row above to compare">
      <Frame className="overflow-x-auto ds-scrollbar">
        <div className="min-w-[720px]">
          <div className="flex items-center gap-2 pb-2 mb-2 border-b border-line-subtle">
            <div className="w-20 shrink-0" />
            {BUTTON_STATES.map((s) => (
              <div key={s} className="w-24 shrink-0 text-2xs font-mono text-fg-subtle uppercase">
                {s}
              </div>
            ))}
          </div>
          {BUTTON_VARIANT_NAMES.map((variant) => (
            <div key={variant} className="flex items-center gap-2 py-1">
              <div className="w-20 shrink-0 text-2xs font-mono text-fg-muted capitalize">
                {variant}
              </div>
              {BUTTON_STATES.map((state) => (
                <div key={state} className="w-24 shrink-0 flex justify-start">
                  <button
                    disabled
                    className={cn(
                      'inline-flex items-center justify-center rounded-lg font-semibold text-xs px-2.5 py-1.5 whitespace-nowrap',
                      BUTTON_VARIANTS[variant][state]
                    )}
                  >
                    {state}
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Frame>
    </Section>

    <Section title="Button" note="size x loading">
      <Frame className="flex flex-wrap items-center gap-3">
        <button className="inline-flex items-center gap-1 rounded-lg font-semibold bg-accent text-fg-on-accent shadow-sm hover:bg-accent-hover text-2xs px-2 py-1 ds-focusable">
          sm
        </button>
        <button className="inline-flex items-center gap-1.5 rounded-lg font-semibold bg-accent text-fg-on-accent shadow-sm hover:bg-accent-hover text-xs px-2.5 py-1.5 ds-focusable">
          md
        </button>
        <button className="inline-flex items-center gap-2 rounded-lg font-semibold bg-accent text-fg-on-accent shadow-sm hover:bg-accent-hover text-sm px-5 py-3 ds-focusable">
          lg
        </button>
        <button
          disabled
          className="inline-flex items-center gap-1.5 rounded-lg font-semibold bg-accent text-fg-on-accent shadow-sm text-xs px-2.5 py-1.5 opacity-50"
        >
          <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
          loading
        </button>
      </Frame>
    </Section>

    <Section title="Badge & Pill" note="tone x style">
      <Frame className="overflow-x-auto ds-scrollbar">
        <div className="min-w-[560px] space-y-2">
          {BADGE_STYLES.map((style) => (
            <div key={style} className="flex items-center gap-2">
              <div className="w-16 shrink-0 text-2xs font-mono text-fg-muted">{style}</div>
              {TONES.map((tone) => (
                <div key={tone} className="w-24 shrink-0 flex justify-start">
                  <span
                    className={cn(
                      'inline-flex items-center font-medium text-xs px-2 py-0.5 rounded-full whitespace-nowrap',
                      BADGE_TONES[tone][style]
                    )}
                  >
                    {tone}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Frame>
    </Section>

    <Section title="Badge" note="size x shape">
      <Frame className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center text-2xs px-1.5 py-0.5 rounded-md bg-accent-subtle text-accent-on-subtle border border-accent-border font-medium">
          sm rounded
        </span>
        <span className="inline-flex items-center text-2xs px-1.5 py-0.5 rounded-full bg-accent-subtle text-accent-on-subtle border border-accent-border font-medium">
          sm pill
        </span>
        <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-md bg-accent-subtle text-accent-on-subtle border border-accent-border font-medium">
          md rounded
        </span>
        <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-full bg-accent-subtle text-accent-on-subtle border border-accent-border font-medium">
          md pill
        </span>
      </Frame>
    </Section>

    <Section title="Tag" note="mono chip">
      <Frame className="flex flex-wrap gap-1.5">
        {['.rounded-xl', '#chrome-ds-re-root', '--ds-accent', 'spacing-16'].map((t) => (
          <span
            key={t}
            className="inline-flex items-center text-2xs px-2 py-0.5 rounded border border-line bg-surface-subtle text-fg-muted font-mono"
          >
            {t}
          </span>
        ))}
      </Frame>
    </Section>

    <Section title="Surface" note="card tones">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-surface border border-line shadow-sm p-3 text-xs text-fg">
          <div className="font-semibold mb-0.5">surface</div>
          <div className="text-fg-muted">Default card</div>
        </div>
        <div className="rounded-xl bg-surface-subtle border border-line-subtle p-3 text-xs text-fg">
          <div className="font-semibold mb-0.5">subtle</div>
          <div className="text-fg-muted">Inset panel</div>
        </div>
        <div className="rounded-xl bg-dark border border-line-dark shadow-lg p-3 text-xs text-on-dark">
          <div className="font-semibold mb-0.5 text-accent-dark">onDark</div>
          <div className="text-on-dark-muted">Inverse surface</div>
        </div>
      </div>
    </Section>
  </div>
);
