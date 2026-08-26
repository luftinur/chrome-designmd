import React from 'react';
import { DesignSystemModel } from '../core/types';
import { MultiPageDesignSystemModel } from '../crawler/aggregator';
import { Palette, Type, Maximize, Layers, Box, Code, Sparkles, CheckCircle2, Play, Compass, Globe } from 'lucide-react';

interface DashboardProps {
  model: DesignSystemModel | null;
  onAnalyzeSingle: () => void;
  onAnalyzeMulti: (maxPages: number) => void;
  isAnalyzing: boolean;
  crawlProgress: string | null;
  onSelectTab: (tab: string) => void;
}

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
        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner">
          <Sparkles className="w-8 h-8 animate-pulse" />
        </div>

        <div className="space-y-1">
          <h3 className="text-xl font-bold text-slate-800">Design System Reverse Engineer</h3>
          <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
            Extract colors, typography, spacing, CSS variables, and component patterns into a structured design system.
          </p>
        </div>

        {/* Action Options */}
        <div className="w-full max-w-xs space-y-3 pt-2">
          {/* Single Page Button */}
          <button
            onClick={onAnalyzeSingle}
            disabled={isAnalyzing}
            className="w-full py-3 px-5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg hover:shadow-blue-500/20 transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            {isAnalyzing && !crawlProgress ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Scanning Current Page...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Analyze Current Page</span>
              </>
            )}
          </button>

          {/* Multi-Page Crawl Box */}
          <div className="p-3.5 bg-slate-900 text-slate-100 rounded-xl border border-slate-800 space-y-2 text-left">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-blue-400">
                <Compass className="w-4 h-4" />
                <span>Multi-Page Crawling Mode</span>
              </div>
              <span className="text-[10px] bg-blue-950 text-blue-300 border border-blue-800 px-2 py-0.5 rounded-full font-mono">
                NEW
              </span>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Auto-discover internal links and aggregate a Master Design System across multiple pages.
            </p>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center space-x-1">
                <span className="text-[10px] text-slate-400 font-semibold uppercase">Max Pages:</span>
                <select
                  value={maxPages}
                  onChange={(e) => setMaxPages(Number(e.target.value))}
                  className="bg-slate-800 border border-slate-700 text-xs text-white rounded px-2 py-1 focus:outline-none"
                >
                  <option value={3}>3 Pages</option>
                  <option value={5}>5 Pages</option>
                  <option value={10}>10 Pages</option>
                  <option value={20}>20 Pages</option>
                </select>
              </div>

              <button
                onClick={() => onAnalyzeMulti(maxPages)}
                disabled={isAnalyzing}
                className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow transition flex items-center space-x-1 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Start Crawl</span>
              </button>
            </div>
          </div>
        </div>

        {/* Progress Bar Display */}
        {crawlProgress && (
          <div className="w-full max-w-xs p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 text-xs font-semibold animate-pulse flex items-center space-x-2">
            <div className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin flex-shrink-0" />
            <span className="truncate">{crawlProgress}</span>
          </div>
        )}
      </div>
    );
  }

  const { summary, qualityScore, metadata } = model;
  const multiModel = (model as MultiPageDesignSystemModel).isMultiPage ? (model as MultiPageDesignSystemModel) : null;

  const statCards = [
    { id: 'colors', label: 'Colors', count: summary.totalColors, icon: Palette, color: 'bg-purple-50 text-purple-600 border-purple-200' },
    { id: 'typography', label: 'Typography', count: summary.totalTypography, icon: Type, color: 'bg-blue-50 text-blue-600 border-blue-200' },
    { id: 'spacing', label: 'Spacing', count: summary.totalSpacing, icon: Maximize, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
    { id: 'components', label: 'Components', count: summary.totalComponents, icon: Layers, color: 'bg-amber-50 text-amber-600 border-amber-200' },
    { id: 'cssVariables', label: 'CSS Variables', count: model.cssVariables.length, icon: Code, color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
    { id: 'radius', label: 'Radius & Shadow', count: summary.totalRadius + summary.totalShadows, icon: Box, color: 'bg-pink-50 text-pink-600 border-pink-200' },
  ];

  return (
    <div className="p-6 space-y-6 ds-scrollbar overflow-y-auto max-h-full">
      {/* Header Info */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Target Website</span>
            {multiModel && (
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                Multi-Page ({multiModel.crawlInventory.totalPagesCrawled} Pages)
              </span>
            )}
          </div>
          <div className="text-base font-bold text-slate-800 truncate max-w-[260px]">{metadata.domain}</div>
        </div>

        <div className="flex space-x-1">
          <button
            onClick={onAnalyzeSingle}
            disabled={isAnalyzing}
            className="px-2.5 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition flex items-center space-x-1 cursor-pointer"
            title="Re-analyze single active page"
          >
            <Play className="w-3 h-3 fill-white" />
            <span>Single</span>
          </button>
          <button
            onClick={() => onAnalyzeMulti(maxPages)}
            disabled={isAnalyzing}
            className="px-2.5 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition flex items-center space-x-1 cursor-pointer"
            title="Run multi-page crawler"
          >
            <Globe className="w-3 h-3" />
            <span>Crawl</span>
          </button>
        </div>
      </div>

      {/* Crawl Progress Status Bar */}
      {crawlProgress && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 text-xs font-semibold animate-pulse flex items-center space-x-2">
          <div className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          <span className="truncate">{crawlProgress}</span>
        </div>
      )}

      {/* Extraction Quality Score */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="text-sm font-semibold tracking-wide">
              {multiModel ? 'Global Master Consistency' : 'Extraction Quality'}
            </span>
          </div>
          <span className="text-2xl font-black text-emerald-400">{qualityScore}%</span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-slate-700/60 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2.5 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${qualityScore}%` }}
          />
        </div>

        <div className="flex justify-between text-[11px] text-slate-400 pt-1">
          <span>{multiModel ? `Aggregated across ${multiModel.crawlInventory.totalPagesCrawled} Pages` : 'Empirical Page Tokens'}</span>
          <span>{summary.totalTokens} Tokens Reconstructed</span>
        </div>
      </div>

      {/* Crawled Pages Inventory (If Multi-Page Model) */}
      {multiModel && (
        <div className="space-y-2 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Crawled Pages Inventory ({multiModel.crawlInventory.totalPagesCrawled})
          </h4>
          <div className="space-y-1.5 max-h-36 overflow-y-auto ds-scrollbar text-xs font-mono">
            {multiModel.crawlInventory.pages.map((p, idx) => (
              <div key={idx} className="flex items-center justify-between bg-white p-2 rounded border border-slate-200">
                <span className="text-blue-600 font-bold truncate max-w-[180px]">{p.pathname}</span>
                <span className="text-slate-500 text-[10px] truncate max-w-[120px]">{p.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid of Stats */}
      <div className="grid grid-cols-2 gap-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              onClick={() => onSelectTab(card.id)}
              className={`p-4 rounded-xl border transition-all text-left hover:scale-[1.02] cursor-pointer flex flex-col justify-between h-24 ${card.color}`}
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
