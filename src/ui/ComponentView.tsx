import React from 'react';
import { ComponentPattern } from '../core/types';
import { Layers } from 'lucide-react';
import { Card, Badge, Tag, SectionHeading, EmptyState } from './primitives';

export const ComponentView: React.FC<{ components: ComponentPattern[] }> = ({ components }) => {
  return (
    <div className="p-5 space-y-4 ds-scrollbar overflow-y-auto max-h-full bg-canvas">
      <SectionHeading>Detected Component Patterns ({components.length})</SectionHeading>
      {components.length === 0 ? (
        <EmptyState description="No distinct repeated UI component patterns detected on this page." />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          {components.map((comp) => (
            <Card key={comp.id} padding="md" className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 min-w-0">
                  <div className="p-1.5 bg-warning-subtle text-warning-fg rounded-lg flex-shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-bold text-fg truncate">{comp.name}</span>
                </div>
                <Badge tone="neutral" style_="subtle" size="sm">
                  {comp.occurrences} uses
                </Badge>
              </div>

              <div className="text-2xs space-y-1 bg-surface-subtle p-2.5 rounded-lg border border-line-subtle font-mono">
                <div className="text-fg-subtle">Sample Selector:</div>
                <div className="text-accent-fg font-semibold truncate">{comp.selectorSample}</div>
              </div>

              {comp.variants.length > 0 && (
                <div className="space-y-1">
                  <div className="text-2xs font-semibold text-fg-muted">Detected Classes:</div>
                  <div className="flex flex-wrap gap-1">
                    {comp.variants.map((v) => (
                      <Tag key={v}>.{v}</Tag>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
