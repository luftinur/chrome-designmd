import React from 'react';
import { Palette, Ruler, Component as ComponentIcon, TextCursorInput, Sparkles } from 'lucide-react';
import { cn } from './primitives';
import { useCopy } from './primitives';
import { ColorTokensSection } from './kit/ColorTokensSection';
import { FoundationsSection } from './kit/FoundationsSection';
import { ComponentSection } from './kit/ComponentSection';
import { FormSection, FeedbackSection } from './kit/FormSection';

type KitTab = 'colors' | 'foundations' | 'components' | 'forms' | 'feedback';

const TABS: Array<{ id: KitTab; label: string; icon: React.ElementType }> = [
  { id: 'colors', label: 'Colors', icon: Palette },
  { id: 'foundations', label: 'Foundations', icon: Ruler },
  { id: 'components', label: 'Components', icon: ComponentIcon },
  { id: 'forms', label: 'Forms', icon: TextCursorInput },
  { id: 'feedback', label: 'Feedback', icon: Sparkles },
];

export const KitView: React.FC = () => {
  const [tab, setTab] = React.useState<KitTab>('colors');
  const { copied, copy } = useCopy();

  return (
    <div className="flex flex-col h-full bg-canvas">
      <div className="px-4 py-2 bg-surface border-b border-line flex items-center gap-1 flex-shrink-0 overflow-x-auto ds-scrollbar">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              role="tab"
              aria-selected={active}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap ds-focusable',
                active
                  ? 'bg-accent-subtle text-accent-on-subtle border border-accent-border'
                  : 'text-fg-muted border border-transparent hover:bg-surface-subtle hover:text-fg'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
        <div className="ml-auto text-2xs font-mono text-fg-subtle pl-3 flex-shrink-0">
          click any swatch to copy
        </div>
      </div>

      <div className="flex-1 overflow-y-auto ds-scrollbar p-5">
        <div className="max-w-5xl mx-auto">
          {tab === 'colors' && <ColorTokensSection onCopy={copy} copied={copied} />}
          {tab === 'foundations' && <FoundationsSection />}
          {tab === 'components' && <ComponentSection />}
          {tab === 'forms' && <FormSection />}
          {tab === 'feedback' && <FeedbackSection />}
        </div>
      </div>
    </div>
  );
};
