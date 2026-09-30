import React, { useState, useEffect, useRef } from 'react';
import { X, LayoutDashboard, Palette, Type, Maximize, Layers, FileText, Component, Sun, Moon } from 'lucide-react';
import { DesignSystemModel, AnalysisStatus } from '../core/types';
import { scanVisibleElements } from '../content/dom-scanner';
import { scanStyles } from '../content/style-scanner';
import { scanCSSVariables } from '../content/token-scanner';
import { detectComponents } from '../content/component-scanner';
import { buildDesignSystemModel } from '../core/normalizer';
import { AIProvider } from '../ai/provider';
import { generateMarkdown } from '../documentation/markdown-generator';
import { discoverInternalLinks } from '../crawler/queue-manager';
import { aggregateMultiPageResults, PageObservation } from '../crawler/aggregator';
import { Dashboard } from './Dashboard';
import { ColorView, TypographyView, SpacingView, CSSVariablesView } from './TokenViews';
import { ComponentView } from './ComponentView';
import { Editor } from './Editor';
import { KitView } from './KitView';
import { applyTheme, persistTheme, resolveInitialTheme, toggleTheme, type ThemeMode } from './theme';
import { cn, Badge } from './primitives';

const MIN_WIDTH = 360;
const MAX_WIDTH = 1280;

const clampWidth = (px: number): number => Math.min(Math.max(px, MIN_WIDTH), MAX_WIDTH);

/** Panel opens at half the viewport so the page stays visible for comparison. */
const defaultWidth = (): number => clampWidth(Math.round(window.innerWidth / 2));

interface OffCanvasPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OffCanvasPanel: React.FC<OffCanvasPanelProps> = ({ isOpen, onClose }) => {
  const [width, setWidth] = useState(defaultWidth);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [crawlProgress, setCrawlProgress] = useState<string | null>(null);
  const [model, setModel] = useState<DesignSystemModel | null>(null);
  const [markdown, setMarkdown] = useState('');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const isDragging = useRef(false);
  const hasCustomWidth = useRef(false);

  // Theme lives on the shadow host so :host([data-ds-theme]) overrides apply
  // to the whole subtree. Applied after mount, when the host exists. Reading
  // the stored preference is async, so ignore the result if we unmount first.
  useEffect(() => {
    let cancelled = false;
    void resolveInitialTheme().then((initial) => {
      if (cancelled) return;
      setTheme(initial);
      applyTheme(initial);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleTheme = () => {
    const next = toggleTheme(theme);
    setTheme(next);
    applyTheme(next);
    void persistTheme(next);
  };

  // Resize handler
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      const newWidth = window.innerWidth - e.clientX;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) {
        hasCustomWidth.current = true;
        setWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      isDragging.current = false;
      document.body.style.userSelect = 'auto';
    };

    // Track viewport changes so the panel keeps its 50% default on window
    // resize or browser zoom. Once the user drags the edge we stop re-fitting
    // and only clamp, so their chosen width survives a resize.
    const handleResize = () => {
      if (isDragging.current) return;
      setWidth((current) => (hasCustomWidth.current ? clampWidth(current) : defaultWidth()));
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const startSingleAnalysis = async () => {
    try {
      setStatus('scanning');
      setCrawlProgress(null);
      await new Promise(r => setTimeout(r, 100)); // allow UI update
      const elements = scanVisibleElements();
      
      setStatus('analyzing');
      const rawStyles = scanStyles(elements);
      const cssVars = scanCSSVariables();
      const components = detectComponents(elements);

      setStatus('generating');
      const dsModel = buildDesignSystemModel(window.location.href, rawStyles, cssVars, components);
      setModel(dsModel);

      // AI Enhancement & Markdown Generation
      const aiProvider = new AIProvider();
      const enhancement = await aiProvider.enhanceDesignSystem(dsModel);
      const generatedMd = generateMarkdown(dsModel, enhancement);
      setMarkdown(generatedMd);

      setStatus('ready');
    } catch (err) {
      console.error('[Design System RE] Single analysis error:', err);
      setStatus('error');
    }
  };

  const startMultiCrawl = async (maxPagesCount: number) => {
    try {
      setStatus('scanning');
      setCrawlProgress('Discovering internal links...');
      await new Promise(r => setTimeout(r, 100));

      const links = discoverInternalLinks(maxPagesCount - 1);
      const urlsToCrawl: Array<{ url: string; pathname: string; title: string }> = [
        { url: window.location.href, pathname: window.location.pathname || '/', title: document.title || 'Homepage' },
        ...links.map(l => ({ url: l.url, pathname: l.pathname, title: l.title || l.pathname }))
      ].slice(0, maxPagesCount);

      const observations: PageObservation[] = [];

      // Scan 1st page (Active tab)
      setCrawlProgress(`Scanning 1/${urlsToCrawl.length}: ${urlsToCrawl[0].pathname}`);
      const mainElements = scanVisibleElements();
      const mainStyles = scanStyles(mainElements);
      const mainVars = scanCSSVariables();
      const mainComps = detectComponents(mainElements);

      observations.push({
        url: urlsToCrawl[0].url,
        pathname: urlsToCrawl[0].pathname,
        title: urlsToCrawl[0].title,
        styles: mainStyles,
        cssVariables: mainVars,
        components: mainComps
      });

      // Crawl subsequent pages asynchronously using fetch + sandbox DOM parser
      for (let i = 1; i < urlsToCrawl.length; i++) {
        const item = urlsToCrawl[i];
        setCrawlProgress(`Crawling ${i + 1}/${urlsToCrawl.length}: ${item.pathname}...`);
        await new Promise(r => setTimeout(r, 150));

        try {
          const resp = await fetch(item.url);
          const htmlText = await resp.text();
          const parser = new DOMParser();
          const doc = parser.parseFromString(htmlText, 'text/html');
          const pageTitle: string = doc.title ? String(doc.title) : String(item.pathname);

          // Create temporary sandbox offscreen container
          const iframe = document.createElement('iframe');
          iframe.style.position = 'absolute';
          iframe.style.width = '1200px';
          iframe.style.height = '800px';
          iframe.style.left = '-9999px';
          iframe.style.top = '-9999px';
          document.body.appendChild(iframe);

          if (iframe.contentDocument) {
            iframe.contentDocument.open();
            iframe.contentDocument.write(htmlText);
            iframe.contentDocument.close();

            const subElements = scanVisibleElements(iframe.contentDocument.body);
            const subStyles = scanStyles(subElements);
            const subComps = detectComponents(subElements);

            observations.push({
              url: item.url,
              pathname: item.pathname,
              title: pageTitle,
              styles: subStyles,
              cssVariables: mainVars,
              components: subComps
            });
          }

          document.body.removeChild(iframe);
        } catch (fetchErr) {
          console.warn(`[Design System RE] Could not crawl page ${item.url}:`, fetchErr);
        }
      }

      setStatus('analyzing');
      setCrawlProgress('Aggregating Multi-Page Design System Model...');
      await new Promise(r => setTimeout(r, 100));

      const masterModel = aggregateMultiPageResults(observations);
      setModel(masterModel);

      setStatus('generating');
      setCrawlProgress('Generating Master Markdown Specification...');
      const aiProvider = new AIProvider();
      const enhancement = await aiProvider.enhanceDesignSystem(masterModel);
      const generatedMd = generateMarkdown(masterModel, enhancement);
      setMarkdown(generatedMd);

      setCrawlProgress(null);
      setStatus('ready');
    } catch (err) {
      console.error('[Design System RE] Multi-page crawl error:', err);
      setCrawlProgress(null);
      setStatus('error');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        height: '100vh',
        width: `${width}px`,
        maxWidth: '100vw',
        zIndex: 2147483647,
        display: 'flex',
        flexDirection: 'column',
        // The shadow host is pointer-events: none so the page underneath stays
        // interactive; the panel opts back in here.
        pointerEvents: 'auto',
      }}
      className="ds-scrollbar font-sans bg-surface text-fg border-l border-line shadow-panel"
    >
      {/* Resizer Handle on Left Border */}
      <div
        onMouseDown={() => {
          isDragging.current = true;
          document.body.style.userSelect = 'none';
        }}
        className="absolute top-0 left-0 bottom-0 w-1.5 hover:w-2.5 hover:bg-overlay-accent cursor-ew-resize transition-all z-10"
        title="Drag to resize panel"
      />

      {/* Header */}
      <div className="px-4 py-3 bg-dark text-on-dark flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-2 min-w-0">
          <div className="w-7 h-7 bg-accent rounded-lg flex items-center justify-center font-bold text-xs text-fg-on-accent flex-shrink-0">
            DS
          </div>
          <div className="min-w-0">
            <h2 className="text-xs font-bold tracking-wide">Design System RE</h2>
            <div className="text-2xs text-on-dark-muted font-mono truncate max-w-[200px]">
              {window.location.hostname}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0">
          {status === 'scanning' || status === 'analyzing' || status === 'generating' ? (
            <Badge tone="accent" style_="subtle" size="sm" icon={
              <span className="w-2.5 h-2.5 border-2 border-current border-t-transparent rounded-full animate-spin flex-shrink-0" />
            }>
              {status}
            </Badge>
          ) : null}

          <button
            onClick={handleToggleTheme}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            aria-label="Toggle theme"
            className="p-1.5 text-on-dark-muted hover:text-on-dark hover:bg-dark-muted rounded-lg transition ds-focusable"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            onClick={onClose}
            aria-label="Close panel"
            className="p-1.5 text-on-dark-muted hover:text-on-dark hover:bg-dark-muted rounded-lg transition ds-focusable"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="px-2 bg-surface-subtle border-b border-line flex items-center space-x-1 overflow-x-auto ds-scrollbar flex-shrink-0 text-xs font-semibold">
        {[
          { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
          { id: 'kit', label: 'Kit', icon: Component },
          { id: 'colors', label: 'Colors', icon: Palette, count: model?.summary.totalColors },
          { id: 'typography', label: 'Typography', icon: Type, count: model?.summary.totalTypography },
          { id: 'spacing', label: 'Spacing', icon: Maximize, count: model?.summary.totalSpacing },
          { id: 'components', label: 'Patterns', icon: Layers, count: model?.summary.totalComponents },
          { id: 'cssVariables', label: 'CSS Vars', count: model?.cssVariables.length },
          { id: 'documentation', label: 'Docs (.md)', icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              role="tab"
              aria-selected={isActive}
              className={cn(
                'px-3 py-2.5 border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap ds-focusable',
                isActive
                  ? 'border-accent text-accent font-bold bg-surface'
                  : 'border-transparent text-fg-muted hover:text-fg hover:bg-surface-muted'
              )}
            >
              {Icon && <Icon className="w-3.5 h-3.5" />}
              <span>{tab.label}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span className="text-2xs px-1.5 py-0.5 bg-surface-muted rounded-full text-fg-muted">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Panel Body */}
      <div className="flex-1 overflow-hidden relative bg-canvas">
        {activeTab === 'dashboard' && (
          <Dashboard
            model={model}
            onAnalyzeSingle={startSingleAnalysis}
            onAnalyzeMulti={startMultiCrawl}
            isAnalyzing={status === 'scanning' || status === 'analyzing' || status === 'generating'}
            crawlProgress={crawlProgress}
            onSelectTab={setActiveTab}
          />
        )}

        {activeTab === 'kit' && <KitView />}

        {activeTab === 'colors' && <ColorView colors={model?.colors || []} />}
        {activeTab === 'typography' && <TypographyView typography={model?.typography || []} />}
        {activeTab === 'spacing' && (
          <SpacingView
            spacing={model?.spacing || []}
            radius={model?.radius || []}
            shadows={model?.shadows || []}
          />
        )}
        {activeTab === 'components' && <ComponentView components={model?.components || []} />}
        {activeTab === 'cssVariables' && <CSSVariablesView cssVars={model?.cssVariables || []} />}
        {activeTab === 'documentation' && (
          <Editor
            markdown={markdown}
            domain={model?.metadata.domain || window.location.hostname}
            onMarkdownChange={setMarkdown}
          />
        )}
      </div>
    </div>
  );
};
