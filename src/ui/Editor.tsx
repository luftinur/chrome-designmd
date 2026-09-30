import React, { useState } from 'react';
import { Copy, Download, Check, Eye, Edit3, Columns } from 'lucide-react';
import { copyMarkdownToClipboard, downloadSplitMarkdownFiles } from '../documentation/serializer';
import { Button, SegmentedControl, Textarea, cn } from './primitives';

type EditorMode = 'edit' | 'preview' | 'split';

interface EditorProps {
  markdown: string;
  domain: string;
  onMarkdownChange: (newMd: string) => void;
}

export const Editor: React.FC<EditorProps> = ({ markdown, domain, onMarkdownChange }) => {
  const [mode, setMode] = useState<EditorMode>('split');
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
    <div className="flex flex-col h-full bg-surface">
      {/* Action Toolbar */}
      <div className="px-4 py-2.5 bg-surface-subtle border-b border-line flex items-center justify-between flex-shrink-0 gap-2 flex-wrap">
        <SegmentedControl<EditorMode>
          ariaLabel="Editor mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'edit', label: 'Edit', icon: <Edit3 className="w-3.5 h-3.5" /> },
            { value: 'split', label: 'Split', icon: <Columns className="w-3.5 h-3.5" /> },
            { value: 'preview', label: 'Preview', icon: <Eye className="w-3.5 h-3.5" /> },
          ]}
        />

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            iconLeft={
              copied ? (
                <Check className="w-3.5 h-3.5 text-success" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-fg-subtle" />
              )
            }
          >
            {copied ? 'Copied!' : 'Copy'}
          </Button>
          <Button
            size="sm"
            onClick={handleDownload}
            iconLeft={<Download className="w-3.5 h-3.5" />}
          >
            Download .md
          </Button>
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="flex-1 overflow-hidden">
        {mode === 'edit' && (
          <Textarea
            value={markdown}
            onChange={(e) => onMarkdownChange(e.target.value)}
            placeholder="Markdown content..."
            className="w-full h-full p-4 text-2xs bg-overlay-inset focus-visible:border-accent"
          />
        )}

        {mode === 'preview' && (
          <div className="w-full h-full p-6 overflow-y-auto ds-scrollbar text-xs leading-relaxed">
            <MarkdownPreview markdown={markdown} />
          </div>
        )}

        {mode === 'split' && (
          <div className="grid grid-cols-1 md:grid-cols-2 h-full divide-y md:divide-y-0 md:divide-x divide-line">
            <Textarea
              value={markdown}
              onChange={(e) => onMarkdownChange(e.target.value)}
              placeholder="Edit Markdown..."
              className="w-full h-full p-4 text-2xs bg-surface-subtle"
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
    <div className="space-y-2 text-fg">
      {lines.map((line, idx) => {
        if (line.startsWith('# ')) {
          return (
            <h1 key={idx} className="text-lg font-black text-fg-strong border-b border-line pb-1 mt-4">
              {line.replace('# ', '')}
            </h1>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <h2 key={idx} className="text-sm font-extrabold text-accent-on-subtle mt-4 mb-1">
              {line.replace('## ', '')}
            </h2>
          );
        }
        if (line.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-xs font-bold text-fg mt-2">
              {line.replace('### ', '')}
            </h3>
          );
        }
        if (line.startsWith('> ')) {
          return (
            <blockquote
              key={idx}
              className="border-l-4 border-accent bg-accent-subtle p-2 text-fg-muted rounded-r text-2xs italic my-2"
            >
              {line.replace('> ', '')}
            </blockquote>
          );
        }
        if (line.startsWith('- ')) {
          return (
            <li key={idx} className={cn('ml-4 list-disc text-2xs text-fg')}>
              {line.replace('- ', '')}
            </li>
          );
        }
        if (line.startsWith('|')) {
          return (
            <div
              key={idx}
              className="font-mono text-[10px] bg-surface-subtle p-1 border-b border-line-subtle whitespace-pre truncate"
            >
              {line}
            </div>
          );
        }
        if (line.trim() === '') {
          return <div key={idx} className="h-1" />;
        }
        return (
          <p key={idx} className="text-2xs text-fg leading-relaxed">
            {line}
          </p>
        );
      })}
    </div>
  );
};
