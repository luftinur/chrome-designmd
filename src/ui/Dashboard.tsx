import React from 'react';
import { DesignSystemModel } from '../core/types';
import { MultiPageDesignSystemModel } from '../crawler/aggregator';
import { Palette, Type, Maximize, Layers, Box, Code, Sparkles, CheckCircle2, Play, Compass, Globe } from 'lucide-react';
import {
  Button,
  Card,
  Badge,
  Alert,
  Select,
  type Tone,
} from './primitives';

interface DashboardProps {
  model: DesignSystemModel | null;
  onAnalyzeSingle: () => void;
  onAnalyzeMulti: (maxPages: number) => void;
  isAnalyzing: boolean;
  crawlProgress: string | null;
  onSelectTab: (tab: string) => void;
}

const CRAWL_OPTIONS = [
  { value: 3, label: '3 Pages' },
  { value: 5, label: '5 Pages' },
  { value: 10, label: '10 Pages' },
  { value: 20, label: '20 Pages' },
];

export const Dashboard: React.FC<DashboardProps> = ({
  model,
  onAnalyzeSingle,
  onAnalyzeMulti,
  isAnalyzing,
  crawlProgress,
  onSelectTab
}) => {
  const [maxPages, setMaxPages] = React.useState<number>(5);

  if (!model) {
    return (
      <div className="p-6 text-center flex flex-col items-center justify-center h-full space-y-5 ds-scrollbar overflow-y-auto">
        <div className="w-16 h-16 bg-accent-subtle text-accent rounded-2xl flex items-center justify-center shadow-xs">
          <Sparkles className="w-8 h-8 animate-pulse" />
        </div>

        <div className="space-y-1">
          <h3 className="text-xl font-bold text-fg-strong">Design System Reverse Engineer</h3>
          <p className="text-xs text-fg-muted max-w-xs leading-relaxed">
            Extract colors, typography, spacing, CSS variables, and component patterns into a structured design system.
          </p>
        </div>

        {/* Action Options */}
        <div className="w-full max-w-xs space-y-3 pt-2">
          <Button
            fullWidth
            size="lg"
            loading={isAnalyzing && !crawlProgress}
            onClick={onAnalyzeSingle}
            iconLeft={!crawlProgress ? <Play className="w-4 h-4 fill-current" /> : undefined}
          >
            {isAnalyzing && !crawlProgress ? 'Scanning Current Page...' : 'Analyze Current Page'}
          </Button>

          {/* Multi-Page Crawl Box */}
          <Card tone="onDark" radius="xl" className="space-y-2 text-left">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-accent-dark">
                <Compass className="w-4 h-4" />
                <span>Multi-Page Crawling Mode</span>
              </div>
              <Badge tone="accent" style_="solid" size="sm" className="font-mono">
                NEW
              </Badge>
            </div>

            <p className="text-2xs text-on-dark-muted leading-relaxed">
              Auto-discover internal links and aggregate a Master Design System across multiple pages.
            </p>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center space-x-1">
                <span className="text-2xs text-on-dark-muted font-semibold uppercase">Max Pages:</span>
                <Select
                  tone="onDark"
                  value={maxPages}
                  onChange={(e) => setMaxPages(Number(e.target.value))}
                  className="w-auto"
                >
                  {CRAWL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </div>

              <Button
                variant="secondary"
                size="sm"
                disabled={isAnalyzing}
                onClick={() => onAnalyzeMulti(maxPages)}
                iconLeft={<Globe className="w-3.5 h-3.5" />}
              >
                Start Crawl
              </Button>
            </div>
          </Card>
        </div>

        {crawlProgress && (
          <Alert tone="accent" busy className="w-full max-w-xs font-semibold">
            {crawlProgress}
          </Alert>
        )}
      </div>
    );
  }

  const { summary, qualityScore, metadata } = model;
  const multiModel = (model as MultiPageDesignSystemModel).isMultiPage ? (model as MultiPageDesignSystemModel) : null;

  const statCards: Array<{
    id: string;
    label: string;
    count: number;
    icon: React.ElementType;
    tone: Tone;
  }> = [
    { id: 'colors', label: 'Colors', count: summary.totalColors, icon: Palette, tone: 'accent' },
    { id: 'typography', label: 'Typography', count: summary.totalTypography, icon: Type, tone: 'info' },
    { id: 'spacing', label: 'Spacing', count: summary.totalSpacing, icon: Maximize, tone: 'success' },
    { id: 'components', label: 'Patterns', count: summary.totalComponents, icon: Layers, tone: 'warning' },
    { id: 'cssVariables', label: 'CSS Vars', count: model.cssVariables.length, icon: Code, tone: 'neutral' },
    { id: 'radius', label: 'Radius & Shadow', count: summary.totalRadius + summary.totalShadows, icon: Box, tone: 'danger' },
  ];

  const TONE_CARD: Record<Tone, string> = {
    neutral: 'bg-surface-subtle text-fg border-line hover:border-line-strong',
    accent: 'bg-accent-subtle text-accent-on-subtle border-accent-border hover:border-accent',
    success: 'bg-success-subtle text-success-on-subtle border-success-border hover:border-success',
    danger: 'bg-danger-subtle text-danger-on-subtle border-danger-border hover:border-danger',
    warning: 'bg-warning-subtle text-warning-on-subtle border-warning-border hover:border-warning',
    info: 'bg-info-subtle text-info-on-subtle border-info-border hover:border-info',
  };

  return (
    <div className="p-6 space-y-6 ds-scrollbar overflow-y-auto max-h-full">
      {/* Header Info */}
      <Card padding="md" radius="2xl" tone="subtle" className="flex items-center justify-between">
        <div className="min-w-0">
          <div className="flex items-center space-x-2 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">
              Target Website
            </span>
            {multiModel && (
              <Badge tone="success" style_="subtle" size="sm" className="font-bold">
                Multi-Page ({multiModel.crawlInventory.totalPagesCrawled} Pages)
              </Badge>
            )}
          </div>
          <div className="text-base font-bold text-fg-strong truncate max-w-[260px]">
            {metadata.domain}
          </div>
        </div>

        <div className="flex space-x-1 flex-shrink-0">
          <Button
            size="sm"
            onClick={onAnalyzeSingle}
            disabled={isAnalyzing}
            iconLeft={<Play className="w-3 h-3 fill-current" />}
            title="Re-analyze single active page"
          >
            Single
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onAnalyzeMulti(maxPages)}
            disabled={isAnalyzing}
            iconLeft={<Globe className="w-3 h-3" />}
            title="Run multi-page crawler"
          >
            Crawl
          </Button>
        </div>
      </Card>

      {crawlProgress && (
        <Alert tone="accent" busy className="font-semibold">
          {crawlProgress}
        </Alert>
      )}

      {/* Extraction Quality Score */}
      <Card tone="onDark" radius="2xl" className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-success-dark" />
            <span className="text-sm font-semibold tracking-wide">
              {multiModel ? 'Global Master Consistency' : 'Extraction Quality'}
            </span>
          </div>
          <span className="text-2xl font-black text-success-dark">{qualityScore}%</span>
        </div>

        <div className="w-full bg-overlay-track rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-success-dark to-info-dark h-2.5 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${qualityScore}%` }}
          />
        </div>

        <div className="flex justify-between text-2xs text-on-dark-muted pt-1">
          <span>
            {multiModel
              ? `Aggregated across ${multiModel.crawlInventory.totalPagesCrawled} Pages`
              : 'Empirical Page Tokens'}
          </span>
          <span>{summary.totalTokens} Tokens Reconstructed</span>
        </div>
      </Card>

      {/* Crawled Pages Inventory */}
      {multiModel && (
        <Card tone="subtle" radius="xl" padding="sm" className="space-y-2">
          <h4 className="text-xs font-bold text-fg uppercase tracking-wider">
            Crawled Pages Inventory ({multiModel.crawlInventory.totalPagesCrawled})
          </h4>
          <div className="space-y-1.5 max-h-36 overflow-y-auto ds-scrollbar text-2xs font-mono">
            {multiModel.crawlInventory.pages.map((p, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between bg-surface p-2 rounded border border-line"
              >
                <span className="text-accent-fg font-bold truncate max-w-[180px]">{p.pathname}</span>
                <span className="text-fg-subtle truncate max-w-[120px]">{p.title}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Grid of Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              onClick={() => onSelectTab(card.id)}
              className={`p-4 rounded-xl border transition-all text-left hover:scale-[1.02] ds-focusable flex flex-col justify-between h-24 ${TONE_CARD[card.tone]}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold opacity-80">{card.label}</span>
                <Icon className="w-4 h-4 opacity-70" />
              </div>
              <div className="text-2xl font-black">{card.count}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
