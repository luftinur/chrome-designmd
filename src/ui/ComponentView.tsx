import React from 'react';
import { ComponentPattern } from '../core/types';
import { Layers } from 'lucide-react';

export const ComponentView: React.FC<{ components: ComponentPattern[] }> = ({ components }) => {
  return (
    <div className="p-5 space-y-4 ds-scrollbar overflow-y-auto max-h-full">
      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Detected Component Patterns ({components.length})</h3>
      {components.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl text-slate-500 text-xs">
          No distinct repeated UI component patterns detected on this page.
        </div>
      ) : (
        <div className="space-y-4">
          {components.map((comp) => (
            <div key={comp.id} className="p-4 bg-white border border-slate-200 rounded-xl space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                    <Layers className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-bold text-slate-800">{comp.name}</span>
                </div>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                  {comp.occurrences} uses
                </span>
              </div>

              <div className="text-xs space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono">
                <div className="text-slate-400">Sample Selector:</div>
                <div className="text-blue-600 font-semibold">{comp.selectorSample}</div>
              </div>

              {comp.variants.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-slate-500">Detected Classes:</div>
                  <div className="flex flex-wrap gap-1">
                    {comp.variants.map((v) => (
                      <span key={v} className="text-[10px] bg-slate-100 text-slate-700 font-mono px-2 py-0.5 rounded border border-slate-200">
                        .{v}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
