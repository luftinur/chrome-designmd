import React from 'react';
import { ColorToken, TypographyToken, SpacingToken, RadiusToken, ShadowToken, CSSVariableToken } from '../core/types';
import {
  Card,
  Badge,
  SectionHeading,
  MetaText,
  EmptyState,
  CopyButton,
  useCopy,
} from './primitives';

export const ColorView: React.FC<{ colors: ColorToken[] }> = ({ colors }) => {
  const { copied, copy } = useCopy();

  return (
    <div className="p-5 space-y-4 ds-scrollbar overflow-y-auto max-h-full bg-canvas">
      <SectionHeading>Color Tokens ({colors.length})</SectionHeading>
      {colors.length === 0 ? (
        <EmptyState description="Run an analysis on a page to extract its color tokens." />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          {colors.map((c) => (
            <Card
              key={c.id}
              padding="sm"
              interactive
              className="flex items-center justify-between"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-lg border border-line shadow-xs flex-shrink-0"
                  style={{ backgroundColor: c.hex }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-fg truncate">
                    {c.suggestedName || c.id}
                  </div>
                  <MetaText className="block">
                    {c.hex} • {c.occurrences} uses
                  </MetaText>
                  {c.cssVariableName && (
                    <div className="text-2xs font-mono text-accent-fg truncate">
                      --{c.cssVariableName}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1 mt-1">
                    {c.roles.map((r) => (
                      <Badge key={r} tone="neutral" style_="subtle" size="sm" shape="rounded" className="uppercase text-2xs">
                        {r}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <CopyButton
                value={c.hex}
                copyKey={c.id}
                copied={copied}
                onCopy={copy}
              />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export const TypographyView: React.FC<{ typography: TypographyToken[] }> = ({ typography }) => {
  return (
    <div className="p-5 space-y-4 ds-scrollbar overflow-y-auto max-h-full bg-canvas">
      <SectionHeading>Typography Scale ({typography.length})</SectionHeading>
      {typography.length === 0 ? (
        <EmptyState description="Run an analysis on a page to extract its type scale." />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          {typography.map((t) => (
            <Card key={t.id} padding="md" className="space-y-2">
              <div className="flex items-center justify-between">
                <Badge tone="accent" style_="subtle" size="sm" shape="rounded" className="uppercase font-bold">
                  {t.category}
                </Badge>
                <Badge tone="neutral" style_="subtle" size="sm">
                  {t.occurrences} uses
                </Badge>
              </div>
              <div
                className="text-fg-strong truncate my-1"
                style={{
                  fontFamily: t.fontFamily,
                  fontSize: t.fontSize,
                  fontWeight: t.fontWeight,
                  lineHeight: t.lineHeight,
                }}
              >
                The quick brown fox
              </div>
              <div className="text-2xs font-mono text-fg-muted flex flex-wrap gap-2 pt-1 border-t border-line-subtle">
                <span>Font: {t.fontFamily}</span>
                <span>•</span>
                <span>Size: {t.fontSize}</span>
                <span>•</span>
                <span>Weight: {t.fontWeight}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export const SpacingView: React.FC<{
  spacing: SpacingToken[];
  radius: RadiusToken[];
  shadows: ShadowToken[];
}> = ({ spacing, radius, shadows }) => {
  return (
    <div className="p-5 space-y-6 ds-scrollbar overflow-y-auto max-h-full bg-canvas">
      <div className="space-y-3">
        <SectionHeading>Spacing Tokens ({spacing.length})</SectionHeading>
        {spacing.length === 0 ? (
          <EmptyState description="No spacing tokens extracted yet." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
            {spacing.map((s) => (
              <Card key={s.id} padding="sm" className="flex items-center justify-between">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-fg truncate">{s.tokenName}</div>
                  <MetaText className="block">{s.value}</MetaText>
                </div>
                <div
                  className="h-2 rounded bg-accent flex-shrink-0"
                  style={{ width: Math.min(48, Math.max(4, s.pixelValue * 1.5)) }}
                />
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <SectionHeading>Border Radius ({radius.length})</SectionHeading>
        {radius.length === 0 ? (
          <EmptyState description="No radius tokens extracted yet." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
            {radius.map((r) => (
              <Card key={r.id} padding="sm" className="flex items-center justify-between">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-fg truncate">{r.tokenName}</div>
                  <MetaText className="block">{r.value}</MetaText>
                </div>
                <div
                  className="w-6 h-6 border-2 border-accent bg-accent-subtle flex-shrink-0"
                  style={{ borderRadius: r.value }}
                />
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <SectionHeading>Shadow Definitions ({shadows.length})</SectionHeading>
        {shadows.length === 0 ? (
          <EmptyState description="No shadow tokens extracted yet." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
            {shadows.map((sh) => (
              <Card key={sh.id} padding="sm" className="flex items-center justify-between">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-fg truncate">{sh.tokenName}</div>
                  <MetaText className="block truncate max-w-[180px]">{sh.boxShadow}</MetaText>
                </div>
                <div
                  className="w-8 h-8 bg-surface rounded-lg border border-line-subtle flex-shrink-0"
                  style={{ boxShadow: sh.boxShadow }}
                />
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const CSSVariablesView: React.FC<{ cssVars: CSSVariableToken[] }> = ({ cssVars }) => {
  return (
    <div className="p-5 space-y-4 ds-scrollbar overflow-y-auto max-h-full bg-canvas">
      <SectionHeading>Explicit CSS Custom Properties ({cssVars.length})</SectionHeading>
      {cssVars.length === 0 ? (
        <EmptyState description="No explicit --* custom properties declared on root stylesheets." />
      ) : (
        <div className="space-y-2 font-mono text-xs">
          {cssVars.map((v) => (
            <Card key={v.name} padding="sm" radius="lg" className="flex items-center justify-between">
              <span className="text-accent-fg font-bold truncate max-w-[180px]">{v.name}</span>
              <span className="text-fg-muted truncate max-w-[160px]">{v.value}</span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
