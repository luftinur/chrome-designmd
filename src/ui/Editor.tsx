import React, { useState } from 'react';
import { Copy, Download, Check, Eye, Edit3, Columns } from 'lucide-react';
import { copyMarkdownToClipboard, downloadSplitMarkdownFiles } from '../documentation/serializer';

interface EditorProps {
  markdown: string;
  domain: string;
  onMarkdownChange: (newMd: string) => void;
}

export const Editor: React.FC<EditorProps> = ({ markdown, domain, onMarkdownChange }) => {
  const [mode, setMode] = useState<'edit' | 'preview' | 'split'>('split');
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyMarkdownToClipboard(markdown);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    downloadSplitMarkdownFiles(markdown, domain);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Action Toolbar */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between flex-shrink-0">
        {/* Mode Toggles */}
        <div className="flex items-center bg-slate-200/80 p-0.5 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setMode('edit')}
            className={`px-2.5 py-1 rounded-md transition flex items-center space-x-1 cursor-pointer ${
              mode === 'edit' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
          <button
            onClick={() => setMode('split')}
            className={`px-2.5 py-1 rounded-md transition flex items-center space-x-1 cursor-pointer ${
              mode === 'split' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>Split</span>
          </button>
          <button
            onClick={() => setMode('preview')}
            className={`px-2.5 py-1 rounded-md transition flex items-center space-x-1 cursor-pointer ${
              mode === 'preview' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className="px-2.5 py-1 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-xs font-semibold shadow-sm transition flex items-center space-x-1 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
          <button
            onClick={handleDownload}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition flex items-center space-x-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .md</span>
          </button>
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="flex-1 overflow-hidden">
        {mode === 'edit' && (
          <textarea
            value={markdown}
            onChange={(e) => onMarkdownChange(e.target.value)}
            className="w-full h-full p-4 font-mono text-xs text-slate-800 bg-slate-900/5 focus:outline-none resize-none ds-scrollbar leading-relaxed"
            placeholder="Markdown content..."
          />
        )}

        {mode === 'preview' && (
          <div className="w-full h-full p-6 overflow-y-auto ds-scrollbar prose prose-slate max-w-none text-xs leading-relaxed space-y-4">
            <MarkdownPreview markdown={markdown} />
          </div>
        )}

        {mode === 'split' && (
          <div className="grid grid-cols-2 h-full divide-x divide-slate-200">
            <textarea
              value={markdown}
              onChange={(e) => onMarkdownChange(e.target.value)}
              className="w-full h-full p-4 font-mono text-[11px] text-slate-800 bg-slate-50 focus:outline-none resize-none ds-scrollbar leading-relaxed"
              placeholder="Edit Markdown..."
            />
            <div className="w-full h-full p-4 overflow-y-auto ds-scrollbar text-xs leading-relaxed">
              <MarkdownPreview markdown={markdown} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Simple Markdown Preview Component
const MarkdownPreview: React.FC<{ markdown: string }> = ({ markdown }) => {
  const lines = markdown.split('\n');

  return (
    <div className="space-y-2 text-slate-800">
      {lines.map((line, idx) => {
        if (line.startsWith('# ')) {
          return <h1 key={idx} className="text-lg font-black text-slate-900 border-b pb-1 mt-4">{line.replace('# ', '')}</h1>;
        }
        if (line.startsWith('## ')) {
          return <h2 key={idx} className="text-sm font-extrabold text-blue-700 mt-4 mb-1">{line.replace('## ', '')}</h2>;
        }
        if (line.startsWith('### ')) {
          return <h3 key={idx} className="text-xs font-bold text-slate-800 mt-2">{line.replace('### ', '')}</h3>;
        }
        if (line.startsWith('> ')) {
          return <blockquote key={idx} className="border-l-4 border-blue-500 bg-blue-50/50 p-2 text-slate-600 rounded-r text-[11px] italic my-2">{line.replace('> ', '')}</blockquote>;
        }
        if (line.startsWith('- ')) {
          return <li key={idx} className="ml-4 list-disc text-[11px] text-slate-700">{line.replace('- ', '')}</li>;
        }
        if (line.startsWith('|')) {
          return <div key={idx} className="font-mono text-[10px] bg-slate-50 p-1 border-b border-slate-100 whitespace-pre truncate">{line}</div>;
        }
        if (line.trim() === '') {
          return <div key={idx} className="h-1" />;
        }
        return <p key={idx} className="text-[11px] text-slate-700 leading-relaxed">{line}</p>;
      })}
    </div>
  );
};
