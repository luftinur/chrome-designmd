import React, { useState } from 'react';
import { ColorToken, TypographyToken, SpacingToken, RadiusToken, ShadowToken, CSSVariableToken } from '../core/types';
import { Copy, Check } from 'lucide-react';

export const ColorView: React.FC<{ colors: ColorToken[] }> = ({ colors }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (hex: string, id: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="p-5 space-y-4 ds-scrollbar overflow-y-auto max-h-full">
      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Color Tokens ({colors.length})</h3>
      <div className="grid grid-cols-1 gap-3">
        {colors.map((c) => (
          <div key={c.id} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-sm hover:border-blue-300 transition">
            <div className="flex items-center space-x-3">
              <div
                className="w-10 h-10 rounded-lg border border-slate-200 shadow-inner flex-shrink-0"
                style={{ backgroundColor: c.hex }}
              />
              <div>
                <div className="text-xs font-bold text-slate-800">{c.suggestedName || c.id}</div>
                <div className="text-xs font-mono text-slate-500">{c.hex} • {c.occurrences} uses</div>
                {c.cssVariableName && (
                  <div className="text-[10px] font-mono text-blue-600">--{c.cssVariableName}</div>
                )}
                <div className="flex flex-wrap gap-1 mt-1">
                  {c.roles.map(r => (
                    <span key={r} className="text-[9px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-medium uppercase">{r}</span>
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={() => handleCopy(c.hex, c.id)}
              className="p-2 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-50 transition cursor-pointer"
            >
              {copiedId === c.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const TypographyView: React.FC<{ typography: TypographyToken[] }> = ({ typography }) => {
  return (
    <div className="p-5 space-y-4 ds-scrollbar overflow-y-auto max-h-full">
      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Typography Scale ({typography.length})</h3>
      <div className="space-y-3">
        {typography.map((t) => (
          <div key={t.id} className="p-4 bg-white border border-slate-200 rounded-xl space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{t.category}</span>
              <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{t.occurrences} uses</span>
            </div>
            <div
              className="text-slate-900 truncate my-1"
              style={{
                fontFamily: t.fontFamily,
                fontSize: t.fontSize,
                fontWeight: t.fontWeight,
                lineHeight: t.lineHeight,
              }}
            >
              The quick brown fox
            </div>
            <div className="text-xs font-mono text-slate-500 flex flex-wrap gap-2 pt-1 border-t border-slate-100">
              <span>Font: {t.fontFamily}</span>
              <span>•</span>
              <span>Size: {t.fontSize}</span>
              <span>•</span>
              <span>Weight: {t.fontWeight}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SpacingView: React.FC<{ spacing: SpacingToken[]; radius: RadiusToken[]; shadows: ShadowToken[] }> = ({ spacing, radius, shadows }) => {
  return (
    <div className="p-5 space-y-6 ds-scrollbar overflow-y-auto max-h-full">
      {/* Spacing */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Spacing Tokens ({spacing.length})</h3>
        <div className="grid grid-cols-2 gap-2">
          {spacing.map((s) => (
            <div key={s.id} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-800">{s.tokenName}</div>
                <div className="text-xs font-mono text-slate-500">{s.value}</div>
              </div>
              <div className="w-8 bg-blue-500 rounded h-2" style={{ width: Math.min(48, s.pixelValue * 1.5) }} />
            </div>
          ))}
        </div>
      </div>

      {/* Radius */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Border Radius ({radius.length})</h3>
        <div className="grid grid-cols-2 gap-2">
          {radius.map((r) => (
            <div key={r.id} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-800">{r.tokenName}</div>
                <div className="text-xs font-mono text-slate-500">{r.value}</div>
              </div>
              <div
                className="w-6 h-6 border-2 border-blue-500 bg-blue-50"
                style={{ borderRadius: r.value }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Shadows */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Shadow Definitions ({shadows.length})</h3>
        <div className="space-y-2">
          {shadows.map((sh) => (
            <div key={sh.id} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
              <div className="truncate max-w-[200px]">
                <div className="text-xs font-bold text-slate-800">{sh.tokenName}</div>
                <div className="text-[10px] font-mono text-slate-500 truncate">{sh.boxShadow}</div>
              </div>
              <div className="w-8 h-8 bg-white rounded-lg border border-slate-100 flex-shrink-0" style={{ boxShadow: sh.boxShadow }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const CSSVariablesView: React.FC<{ cssVars: CSSVariableToken[] }> = ({ cssVars }) => {
  return (
    <div className="p-5 space-y-4 ds-scrollbar overflow-y-auto max-h-full">
      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Explicit CSS Custom Properties ({cssVars.length})</h3>
      {cssVars.length === 0 ? (
        <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-500">
          No explicit CSS custom properties (<code>--*</code>) declared on root stylesheets.
        </div>
      ) : (
        <div className="space-y-2 font-mono text-xs">
          {cssVars.map((v) => (
            <div key={v.name} className="p-2.5 bg-white border border-slate-200 rounded-lg flex items-center justify-between truncate">
              <span className="text-blue-600 font-bold truncate max-w-[180px]">{v.name}</span>
              <span className="text-slate-600 truncate max-w-[160px]">{v.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
