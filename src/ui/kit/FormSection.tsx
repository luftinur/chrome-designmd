import React from 'react';
import {
  cn,
  FieldWrapper,
  Input,
  Select,
  Textarea,
  Spinner,
  ProgressBar,
  SegmentedControl,
  type Tone,
} from '../primitives';


const Section: React.FC<{ title: string; note?: string; children: React.ReactNode }> = ({
  title,
  note,
  children,
}) => (
  <section className="space-y-2.5">
    <div className="flex items-baseline gap-2">
      <h3 className="text-xs font-bold text-fg uppercase tracking-wider">{title}</h3>
      {note && <span className="text-2xs text-fg-subtle">{note}</span>}
    </div>
    {children}
  </section>
);

const Frame: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cn('rounded-xl border border-line bg-surface p-3', className)}>{children}</div>
);

const ALERT_TONES: Tone[] = ['accent', 'success', 'danger', 'warning', 'info', 'neutral'];

export const FormSection: React.FC = () => (
  <div className="space-y-6">
    <Section title="Text Field" note="default / focus / invalid / disabled">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <FieldWrapper label="Default" hint="Normal resting state">
          <Input placeholder="Placeholder text" />
        </FieldWrapper>
        <FieldWrapper label="Focus" hint="Tab into this field">
          <Input defaultValue="Focused value" />
        </FieldWrapper>
        <FieldWrapper label="Invalid" error="This field is required">
          <Input invalid defaultValue="bad value" />
        </FieldWrapper>
        <FieldWrapper label="Disabled">
          <Input disabled defaultValue="Read only" />
        </FieldWrapper>
      </div>
    </Section>

    <Section title="Textarea">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FieldWrapper label="Default" hint="Resizable: none">
          <Textarea rows={4} placeholder="Markdown content..." />
        </FieldWrapper>
        <FieldWrapper label="Disabled">
          <Textarea rows={4} disabled defaultValue="Locked content" />
        </FieldWrapper>
      </div>
    </Section>

    <Section title="Select" note="surface / onDark / invalid">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <FieldWrapper label="Surface">
          <Select defaultValue="5">
            <option value="3">3 Pages</option>
            <option value="5">5 Pages</option>
            <option value="10">10 Pages</option>
          </Select>
        </FieldWrapper>
        <FieldWrapper label="Invalid" error="Select an option">
          <Select invalid defaultValue="">
            <option value="">Choose…</option>
            <option value="1">One</option>
          </Select>
        </FieldWrapper>
        <div className="rounded-xl bg-dark border border-line-dark p-3 space-y-1">
          <label className="block text-2xs font-semibold uppercase tracking-wider text-on-dark-muted">
            On dark
          </label>
          <Select tone="onDark" defaultValue="5">
            <option value="3">3 Pages</option>
            <option value="5">5 Pages</option>
            <option value="10">10 Pages</option>
          </Select>
        </div>
      </div>
    </Section>

    <Section title="Segmented Control">
      <Frame>
        <SegmentedControl
          ariaLabel="Preview mode"
          value="split"
          onChange={() => {}}
          options={[
            { value: 'edit', label: 'Edit' },
            { value: 'split', label: 'Split' },
            { value: 'preview', label: 'Preview' },
          ]}
        />
      </Frame>
    </Section>
  </div>
);

export const FeedbackSection: React.FC = () => {
  return (
    <div className="space-y-6">
      <Section title="Alert" note="tone variants">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
          {ALERT_TONES.map((tone) => (
            <div
              key={tone}
              className={cn(
                'flex items-start gap-2 rounded-xl border p-3 text-xs',
                tone === 'neutral' && 'bg-surface-subtle border-line text-fg',
                tone === 'accent' && 'bg-accent-subtle border-accent-border text-accent-on-subtle',
                tone === 'success' && 'bg-success-subtle border-success-border text-success-on-subtle',
                tone === 'danger' && 'bg-danger-subtle border-danger-border text-danger-on-subtle',
                tone === 'warning' && 'bg-warning-subtle border-warning-border text-warning-on-subtle',
                tone === 'info' && 'bg-info-subtle border-info-border text-info-on-subtle'
              )}
            >
              <div className="min-w-0">
                <div className="font-semibold capitalize">{tone}</div>
                <div className="truncate">Supporting message text</div>
              </div>
            </div>
          ))}
          <div className="flex items-start gap-2 rounded-xl border border-accent-border bg-accent-subtle text-accent-on-subtle p-3 text-xs animate-pulse">
            <Spinner size="xs" className="mt-0.5" />
            <div className="min-w-0">
              <div className="font-semibold">busy</div>
              <div className="truncate">Crawling 2/5: /pricing</div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Spinner" note="size x tone">
        <Frame className="flex flex-wrap items-center gap-4">
          {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
            <div key={size} className="flex flex-col items-center gap-1">
              <Spinner size={size} tone="accent" />
              <span className="text-2xs font-mono text-fg-subtle">{size}</span>
            </div>
          ))}
          {(['success', 'danger', 'warning', 'info'] as const).map((tone) => (
            <div key={tone} className="flex flex-col items-center gap-1">
              <Spinner size="md" tone={tone} />
              <span className="text-2xs font-mono text-fg-subtle">{tone}</span>
            </div>
          ))}
        </Frame>
      </Section>

      <Section title="Progress" note="tone x value">
        <Frame className="space-y-3">
          {([25, 50, 75, 100] as const).map((v) => (
            <div key={v} className="space-y-1">
              <div className="flex justify-between text-2xs font-mono text-fg-muted">
                <span>{v}%</span>
                <span>{v >= 100 ? 'complete' : 'in progress'}</span>
              </div>
              <ProgressBar value={v} />
            </div>
          ))}
          <div className="space-y-1">
            <div className="text-2xs font-mono text-fg-muted">success / dark track</div>
            <ProgressBar value={68} tone="success" />
          </div>
        </Frame>
      </Section>
    </div>
  );
};
