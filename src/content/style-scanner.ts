import { ScannedElement } from './dom-scanner';

export interface RawStyleObservations {
  colors: Map<string, { occurrences: number; roles: Set<string> }>;
  typography: Map<string, {
    fontFamily: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    letterSpacing: string;
    occurrences: number;
    tagNames: Set<string>;
    sampleText: string;
  }>;
  spacing: Map<string, { value: string; px: number; occurrences: number; sources: Set<'margin' | 'padding' | 'gap'> }>;
  radius: Map<string, { value: string; px: number; occurrences: number }>;
  shadows: Map<string, { boxShadow: string; occurrences: number }>;
}

export function normalizeColorToHex(colorStr: string): string | null {
  if (!colorStr || colorStr === 'transparent' || colorStr === 'rgba(0, 0, 0, 0)') {
    return null;
  }

  // Handle rgb / rgba
  const rgbaMatch = colorStr.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/i);
  if (rgbaMatch) {
    const r = parseInt(rgbaMatch[1], 10).toString(16).padStart(2, '0');
    const g = parseInt(rgbaMatch[2], 10).toString(16).padStart(2, '0');
    const b = parseInt(rgbaMatch[3], 10).toString(16).padStart(2, '0');
    const aVal = rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1;

    if (aVal === 0) return null; // Fully transparent

    if (aVal < 1) {
      const a = Math.round(aVal * 255).toString(16).padStart(2, '0');
      return `#${r}${g}${b}${a}`.toUpperCase();
    }
    return `#${r}${g}${b}`.toUpperCase();
  }

  // Handle 3 or 6 digit HEX
  if (colorStr.startsWith('#')) {
    if (colorStr.length === 4) {
      const r = colorStr[1] + colorStr[1];
      const g = colorStr[2] + colorStr[2];
      const b = colorStr[3] + colorStr[3];
      return `#${r}${g}${b}`.toUpperCase();
    }
    return colorStr.toUpperCase();
  }

  return null;
}

export function cleanFontFamily(rawFamily: string): string {
  if (!rawFamily) return 'sans-serif';
  // Take primary font family name, remove quotes
  const first = rawFamily.split(',')[0].replace(/['"]/g, '').trim();
  if (first === '-apple-system' || first === 'BlinkMacSystemFont') return 'System UI (Apple)';
  if (first === 'Segoe UI') return 'Segoe UI';
  if (first === 'Roboto') return 'Roboto';
  if (first === 'Helvetica Neue' || first === 'Helvetica') return 'Helvetica';
  if (first === 'Arial') return 'Arial';
  return first || 'sans-serif';
}

export function scanStyles(elements: ScannedElement[]): RawStyleObservations {
  const colors = new Map<string, { occurrences: number; roles: Set<string> }>();
  const typography = new Map<string, {
    fontFamily: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    letterSpacing: string;
    occurrences: number;
    tagNames: Set<string>;
    sampleText: string;
  }>();
  const spacing = new Map<string, { value: string; px: number; occurrences: number; sources: Set<'margin' | 'padding' | 'gap'> }>;
  const radius = new Map<string, { value: string; px: number; occurrences: number }>;
  const shadows = new Map<string, { boxShadow: string; occurrences: number }>;

  const addColor = (raw: string, role: string) => {
    const hex = normalizeColorToHex(raw);
    if (!hex) return;
    const existing = colors.get(hex);
    if (existing) {
      existing.occurrences++;
      existing.roles.add(role);
    } else {
      colors.set(hex, { occurrences: 1, roles: new Set([role]) });
    }
  };

  const addSpacing = (valueStr: string, source: 'margin' | 'padding' | 'gap') => {
    if (!valueStr || valueStr === '0px' || valueStr === 'auto' || valueStr.includes('calc')) return;
    const parts = valueStr.split(' ');
    for (const p of parts) {
      if (!p.endsWith('px')) continue;
      const px = parseFloat(p);
      if (px <= 0 || px > 160) continue;

      const key = `${px}px`;
      const existing = spacing.get(key);
      if (existing) {
        existing.occurrences++;
        existing.sources.add(source);
      } else {
        spacing.set(key, { value: key, px, occurrences: 1, sources: new Set([source]) });
      }
    }
  };

  for (const item of elements) {
    const s = item.computedStyle;

    // Colors
    addColor(s.color, inferColorRole(item, 'color'));
    addColor(s.backgroundColor, inferColorRole(item, 'background'));
    addColor(s.borderColor, inferColorRole(item, 'border'));

    // Typography (Only scan elements that carry text or are semantic text tags)
    if (item.hasText) {
      const fontFamily = cleanFontFamily(s.fontFamily);
      const fontSize = s.fontSize;
      const fontWeight = s.fontWeight;
      let lineHeight = s.lineHeight;

      if (lineHeight === 'normal') {
        const px = parseFloat(fontSize);
        lineHeight = `${Math.round(px * 1.4)}px`;
      }

      const letterSpacing = s.letterSpacing || 'normal';

      if (fontSize && fontFamily) {
        const typeKey = `${fontFamily}|${fontSize}|${fontWeight}`;
        const existingType = typography.get(typeKey);
        if (existingType) {
          existingType.occurrences++;
          existingType.tagNames.add(item.tagName);
          if (!existingType.sampleText && item.textSnippet) {
            existingType.sampleText = item.textSnippet;
          }
        } else {
          typography.set(typeKey, {
            fontFamily,
            fontSize,
            fontWeight,
            lineHeight,
            letterSpacing,
            occurrences: 1,
            tagNames: new Set([item.tagName]),
            sampleText: item.textSnippet || 'Sample Text'
          });
        }
      }
    }

    // Spacing
    addSpacing(s.paddingTop, 'padding');
    addSpacing(s.paddingRight, 'padding');
    addSpacing(s.paddingBottom, 'padding');
    addSpacing(s.paddingLeft, 'padding');
    addSpacing(s.marginTop, 'margin');
    addSpacing(s.marginRight, 'margin');
    addSpacing(s.marginBottom, 'margin');
    addSpacing(s.marginLeft, 'margin');
    addSpacing(s.gap, 'gap');

    // Border Radius
    const rad = s.borderRadius;
    if (rad && rad !== '0px') {
      const px = parseFloat(rad);
      if (!isNaN(px) && px > 0) {
        const radKey = `${px}px`;
        const existingRad = radius.get(radKey);
        if (existingRad) {
          existingRad.occurrences++;
        } else {
          radius.set(radKey, { value: radKey, px, occurrences: 1 });
        }
      }
    }

    // Shadow
    const shadow = s.boxShadow;
    if (shadow && shadow !== 'none') {
      const existingShadow = shadows.get(shadow);
      if (existingShadow) {
        existingShadow.occurrences++;
      } else {
        shadows.set(shadow, { boxShadow: shadow, occurrences: 1 });
      }
    }
  }

  return { colors, typography, spacing, radius, shadows };
}

const PRIMARY_CLASS_RE = /(primary|brand|cta|btn|button)/i;
const ACCENT_CLASS_RE = /(badge|chip|tag|pill|status|alert|error|warning|success|info|notification|highlight|dot)/i;
const SECONDARY_CLASS_RE = /(secondary|muted|subtle|disabled|placeholder|ghost|subdued)/i;

function inferColorRole(item: ScannedElement, prop: 'color' | 'background' | 'border'): string {
  const target = `${item.tagName} ${item.className} ${item.id}`;
  const isAccent = ACCENT_CLASS_RE.test(target);
  const isSecondary = SECONDARY_CLASS_RE.test(target);
  const isPrimary = PRIMARY_CLASS_RE.test(target);

  if (prop === 'color') {
    if (isAccent) return 'accent';
    if (isSecondary) return 'secondary';
    if (isPrimary || item.tagName === 'a' || item.tagName === 'button') return 'primary';
    return 'text';
  }

  if (prop === 'background') {
    if (isAccent) return 'accent';
    if (isSecondary) return 'secondary';
    if (isPrimary || item.tagName === 'button') return 'primary';
    return 'background';
  }

  if (isAccent) return 'accent';
  if (isPrimary) return 'primary';
  return 'border';
}
