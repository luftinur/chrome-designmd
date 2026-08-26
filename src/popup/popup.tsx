import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Sparkles, Play, Sidebar, Layout, Layers, Palette, Type } from 'lucide-react';
import '../ui/styles.css';

const PopupApp: React.FC = () => {
  const [domain, setDomain] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'analyzing' | 'done'>('idle');
  const [summary, setSummary] = useState<{ colors: number; typography: number; components: number; tokens: number } | null>(null);

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.url) {
        try {
          const u = new URL(tabs[0].url);
          setDomain(u.hostname);
        } catch {
          setDomain('Current Webpage');
        }
      }
    });
  }, []);

  const openSidePanel = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id && chrome.sidePanel) {
      await chrome.sidePanel.open({ tabId: tab.id });
      window.close();
    }
  };

  const toggleOnPageDrawer = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      try {
        await chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_PANEL' });
      } catch {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content.js']
        });
        setTimeout(() => {
          chrome.tabs.sendMessage(tab.id!, { type: 'TOGGLE_PANEL' });
        }, 150);
      }
      window.close();
    }
  };

  const analyzeInPopup = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;

    setStatus('analyzing');
    try {
      // Execute scanner script in active tab
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const colorSet = new Set<string>();
          const typeSet = new Set<string>();
          const elements = Array.from(document.body.querySelectorAll('*')).slice(0, 500);

          elements.forEach(el => {
            const style = window.getComputedStyle(el);
            if (style.color && style.color !== 'rgba(0, 0, 0, 0)') colorSet.add(style.color);
            if (style.backgroundColor && style.backgroundColor !== 'rgba(0, 0, 0, 0)') colorSet.add(style.backgroundColor);
            if (style.fontFamily) typeSet.add(style.fontFamily.split(',')[0].trim());
          });

          const buttons = document.querySelectorAll('button, .btn, [role="button"]').length;
          const inputs = document.querySelectorAll('input, select, textarea').length;
          const cards = document.querySelectorAll('.card, .panel, article, section').length;

          return {
            colorsCount: colorSet.size,
            typographyCount: typeSet.size,
            componentsCount: buttons + inputs + cards,
            totalTokens: colorSet.size + typeSet.size + 12
          };
        }
      });

      if (results && results[0]?.result) {
        const res = results[0].result;
        setSummary({
          colors: res.colorsCount,
          typography: res.typographyCount,
          components: res.componentsCount,
          tokens: res.totalTokens
        });
      }
      setStatus('done');
    } catch (err) {
      console.error('Popup analysis error:', err);
      setStatus('idle');
    }
  };

  return (
    <div className="p-5 space-y-4 font-sans text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center font-bold text-xs shadow-lg shadow-blue-600/30">
            DS
          </div>
          <div>
            <h1 className="text-sm font-bold text-white">Design System RE</h1>
            <p className="text-[11px] text-slate-400 font-mono truncate max-w-[200px]">{domain || 'Ready'}</p>
          </div>
        </div>
        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-semibold border border-emerald-500/30">
          v1.0.0
        </span>
      </div>

      {/* Main Trigger Buttons */}
      <div className="space-y-2">
        <button
          onClick={toggleOnPageDrawer}
          className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg transition flex items-center justify-center space-x-2 cursor-pointer"
        >
          <Layout className="w-4 h-4" />
          <span>Toggle On-Page Drawer</span>
        </button>

        <button
          onClick={openSidePanel}
          className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl transition flex items-center justify-center space-x-2 cursor-pointer"
        >
          <Sidebar className="w-4 h-4 text-blue-400" />
          <span>Open Native Side Panel</span>
        </button>
      </div>

      {/* Quick Analysis in Popup */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300">Quick Scan Overview</span>
          <button
            onClick={analyzeInPopup}
            disabled={status === 'analyzing'}
            className="text-[11px] text-blue-400 hover:text-blue-300 font-semibold flex items-center space-x-1 cursor-pointer"
          >
            <Play className="w-3 h-3 fill-blue-400" />
            <span>{status === 'analyzing' ? 'Scanning...' : 'Quick Scan'}</span>
          </button>
        </div>

        {summary ? (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 bg-slate-900/60 rounded-lg flex items-center space-x-2 border border-slate-700/50">
              <Palette className="w-4 h-4 text-purple-400" />
              <div>
                <div className="font-bold text-white">{summary.colors}</div>
                <div className="text-[10px] text-slate-400">Colors</div>
              </div>
            </div>
            <div className="p-2 bg-slate-900/60 rounded-lg flex items-center space-x-2 border border-slate-700/50">
              <Type className="w-4 h-4 text-blue-400" />
              <div>
                <div className="font-bold text-white">{summary.typography}</div>
                <div className="text-[10px] text-slate-400">Fonts</div>
              </div>
            </div>
            <div className="p-2 bg-slate-900/60 rounded-lg flex items-center space-x-2 border border-slate-700/50">
              <Layers className="w-4 h-4 text-amber-400" />
              <div>
                <div className="font-bold text-white">{summary.components}</div>
                <div className="text-[10px] text-slate-400">Components</div>
              </div>
            </div>
            <div className="p-2 bg-slate-900/60 rounded-lg flex items-center space-x-2 border border-slate-700/50">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="font-bold text-white">{summary.tokens}</div>
                <div className="text-[10px] text-slate-400">Tokens</div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Click <strong>Toggle On-Page Drawer</strong> to open the full interactive analyzer drawer on your webpage.
          </p>
        )}
      </div>
    </div>
  );
};

const root = createRoot(document.getElementById('popup-root')!);
root.render(<PopupApp />);
