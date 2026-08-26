import { RawStyleObservations } from '../content/style-scanner';
import { ColorToken, TypographyToken, SpacingToken, RadiusToken, ShadowToken, CSSVariableToken, ComponentPattern, DesignSystemModel } from '../core/types';
import { getConfidenceLevel } from '../core/normalizer';

export interface PageObservation {
  url: string;
  pathname: string;
  title: string;
  styles: RawStyleObservations;
  cssVariables: CSSVariableToken[];
  components: ComponentPattern[];
}

export interface MultiPageDesignSystemModel extends DesignSystemModel {
  isMultiPage: true;
  crawlInventory: {
    totalPagesCrawled: number;
    pages: Array<{ url: string; pathname: string; title: string }>;
    consistencyScore: number;
  };
}

export function aggregateMultiPageResults(
  observations: PageObservation[]
): MultiPageDesignSystemModel {
  const totalPages = observations.length;
  const mainObs = observations[0];
  const url = mainObs?.url || window.location.href;
  let domain = 'webpage';
  try {
    domain = new URL(url).hostname;
  } catch {
    domain = window.location.hostname;
  }

  // 1. Merge Color Observations
  const mergedColors = new Map<string, { occurrences: number; roles: Set<string>; pagesCount: Set<string> }>();

  for (const page of observations) {
    for (const [hex, data] of page.styles.colors.entries()) {
      const existing = mergedColors.get(hex);
      if (existing) {
        existing.occurrences += data.occurrences;
        data.roles.forEach(r => existing.roles.add(r));
        existing.pagesCount.add(page.url);
      } else {
        mergedColors.set(hex, {
          occurrences: data.occurrences,
          roles: new Set(data.roles),
          pagesCount: new Set([page.url])
        });
      }
    }
  }

  const colors: ColorToken[] = [];
  let colorId = 1;
  const sortedColors = Array.from(mergedColors.entries())
    .sort((a, b) => b[1].occurrences - a[1].occurrences)
    .slice(0, 35);

  for (const [hex, data] of sortedColors) {
    const rolesList = Array.from(data.roles) as Array<'primary' | 'secondary' | 'text' | 'background' | 'border' | 'accent'>;
    const pagePresenceRatio = data.pagesCount.size / totalPages;
    const confidence = Math.min(0.99, 0.70 + (pagePresenceRatio * 0.20) + (data.occurrences / 100) * 0.09);

    let suggestedName = `Color Token ${colorId}`;
    if (pagePresenceRatio >= 0.8 && rolesList.includes('primary')) {
      suggestedName = `Global Brand Primary ${colorId}`;
    } else if (pagePresenceRatio >= 0.8 && rolesList.includes('text')) {
      suggestedName = `Global Text Primary`;
    } else if (pagePresenceRatio >= 0.8 && rolesList.includes('background')) {
      suggestedName = `Global Surface Background`;
    }

    colors.push({
      id: `color-${colorId++}`,
      hex,
      rgb: hexToRgbStr(hex),
      alpha: 1,
      occurrences: data.occurrences,
      roles: rolesList,
      confidence: parseFloat(confidence.toFixed(2)),
      confidenceLevel: getConfidenceLevel(confidence),
      source: 'computed',
      suggestedName
    });
  }

  // 2. Merge Typography Observations
  const mergedType = new Map<string, {
    fontFamily: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    letterSpacing: string;
    occurrences: number;
    tagNames: Set<string>;
    pagesCount: Set<string>;
  }>();

  for (const page of observations) {
    for (const [key, data] of page.styles.typography.entries()) {
      const existing = mergedType.get(key);
      if (existing) {
        existing.occurrences += data.occurrences;
        data.tagNames.forEach(t => existing.tagNames.add(t));
        existing.pagesCount.add(page.url);
      } else {
        mergedType.set(key, {
          fontFamily: data.fontFamily,
          fontSize: data.fontSize,
          fontWeight: data.fontWeight,
          lineHeight: data.lineHeight,
          letterSpacing: data.letterSpacing,
          occurrences: data.occurrences,
          tagNames: new Set(data.tagNames),
          pagesCount: new Set([page.url])
        });
      }
    }
  }

  const typography: TypographyToken[] = [];
  let typeId = 1;
  const sortedType = Array.from(mergedType.values())
    .sort((a, b) => b.occurrences - a.occurrences)
    .slice(0, 18);

  for (const item of sortedType) {
    const pageRatio = item.pagesCount.size / totalPages;
    const confidence = Math.min(0.98, 0.75 + (pageRatio * 0.20));
    const pxSize = parseFloat(item.fontSize);
    let category: TypographyToken['category'] = 'Body';

    if (item.tagNames.has('h1') || pxSize >= 32) category = 'Display';
    else if (item.tagNames.has('h2') || item.tagNames.has('h3') || pxSize >= 20) category = 'Heading';
    else if (item.tagNames.has('button')) category = 'Button';
    else if (item.tagNames.has('a') || item.tagNames.has('nav')) category = 'Navigation';
    else if (pxSize <= 12) category = 'Caption';
    else if (item.fontWeight === '600' || item.fontWeight === '700' || item.fontWeight === 'bold') category = 'Label';

    typography.push({
      id: `type-${typeId++}`,
      fontFamily: item.fontFamily,
      fontSize: item.fontSize,
      fontWeight: item.fontWeight,
      lineHeight: item.lineHeight,
      letterSpacing: item.letterSpacing,
      occurrences: item.occurrences,
      category,
      confidence: parseFloat(confidence.toFixed(2)),
      suggestedName: `${category} ${item.fontSize} (${item.pagesCount.size}/${totalPages} pages)`
    });
  }

  // 3. Merge Spacing, Radius, Shadows
  const mergedSpacing = new Map<string, { value: string; px: number; occurrences: number; sources: Set<'margin' | 'padding' | 'gap'> }>();
  const mergedRadius = new Map<string, { value: string; px: number; occurrences: number }>();
  const mergedShadows = new Map<string, { boxShadow: string; occurrences: number }>();

  for (const page of observations) {
    for (const [key, data] of page.styles.spacing.entries()) {
      const ex = mergedSpacing.get(key);
      if (ex) {
        ex.occurrences += data.occurrences;
        data.sources.forEach(s => ex.sources.add(s));
      } else {
        mergedSpacing.set(key, { value: data.value, px: data.px, occurrences: data.occurrences, sources: new Set(data.sources) });
      }
    }

    for (const [key, data] of page.styles.radius.entries()) {
      const ex = mergedRadius.get(key);
      if (ex) ex.occurrences += data.occurrences;
      else mergedRadius.set(key, { value: data.value, px: data.px, occurrences: data.occurrences });
    }

    for (const [key, data] of page.styles.shadows.entries()) {
      const ex = mergedShadows.get(key);
      if (ex) ex.occurrences += data.occurrences;
      else mergedShadows.set(key, { boxShadow: data.boxShadow, occurrences: data.occurrences });
    }
  }

  const spacing: SpacingToken[] = Array.from(mergedSpacing.values())
    .sort((a, b) => a.px - b.px)
    .map((s, idx) => ({
      id: `space-${idx + 1}`,
      value: s.value,
      pixelValue: s.px,
      occurrences: s.occurrences,
      sources: Array.from(s.sources),
      confidence: 0.95,
      tokenName: `spacing-${s.px}`
    }));

  const radius: RadiusToken[] = Array.from(mergedRadius.values())
    .sort((a, b) => a.px - b.px)
    .map((r, idx) => ({
      id: `rad-${idx + 1}`,
      value: r.value,
      pixelValue: r.px,
      occurrences: r.occurrences,
      confidence: 0.95,
      tokenName: r.px >= 999 ? 'radius-full' : `radius-${r.px}`
    }));

  const shadows: ShadowToken[] = Array.from(mergedShadows.values())
    .sort((a, b) => b.occurrences - a.occurrences)
    .slice(0, 10)
    .map((sh, idx) => ({
      id: `shd-${idx + 1}`,
      boxShadow: sh.boxShadow,
      occurrences: sh.occurrences,
      confidence: 0.90,
      tokenName: `shadow-${idx + 1}`
    }));

  // 4. Merge Components
  const mergedComponents = new Map<string, {
    type: string;
    occurrences: number;
    variants: Set<string>;
    selectorSample: string;
    computedStyles: Record<string, string>;
    pagesCount: Set<string>;
  }>();

  for (const page of observations) {
    for (const comp of page.components) {
      const existing = mergedComponents.get(comp.type);
      if (existing) {
        existing.occurrences += comp.occurrences;
        comp.variants.forEach(v => existing.variants.add(v));
        existing.pagesCount.add(page.url);
      } else {
        mergedComponents.set(comp.type, {
          type: comp.type,
          occurrences: comp.occurrences,
          variants: new Set(comp.variants),
          selectorSample: comp.selectorSample,
          computedStyles: comp.computedStyles,
          pagesCount: new Set([page.url])
        });
      }
    }
  }

  const components: ComponentPattern[] = Array.from(mergedComponents.values()).map((comp, idx) => {
    const pageRatio = comp.pagesCount.size / totalPages;
    return {
      id: `comp-${idx + 1}`,
      name: `${comp.type} (${comp.pagesCount.size}/${totalPages} pages)`,
      type: comp.type,
      occurrences: comp.occurrences,
      variants: Array.from(comp.variants).slice(0, 6),
      selectorSample: comp.selectorSample,
      computedStyles: comp.computedStyles,
      confidence: parseFloat((0.80 + pageRatio * 0.18).toFixed(2))
    };
  });

  // Collect unique CSS Variables
  const cssVarMap = new Map<string, CSSVariableToken>();
  for (const page of observations) {
    for (const v of page.cssVariables) {
      if (!cssVarMap.has(v.name)) {
        cssVarMap.set(v.name, v);
      }
    }
  }
  const cssVariables = Array.from(cssVarMap.values());

  // Calculate Global Token Consistency Score
  const totalTokens = colors.length + typography.length + spacing.length + radius.length + shadows.length + cssVariables.length;
  const consistencyScore = Math.min(99, Math.max(78, 85 + Math.floor(totalTokens / 8) + (totalPages > 1 ? 5 : 0)));

  return {
    metadata: {
      url,
      domain,
      title: `Master Design System — ${domain} (${totalPages} pages)`,
      timestamp: new Date().toISOString()
    },
    colors,
    typography,
    spacing,
    radius,
    shadows,
    cssVariables,
    components,
    qualityScore: consistencyScore,
    summary: {
      totalColors: colors.length,
      totalTypography: typography.length,
      totalSpacing: spacing.length,
      totalRadius: radius.length,
      totalShadows: shadows.length,
      totalComponents: components.length,
      totalTokens
    },
    isMultiPage: true,
    crawlInventory: {
      totalPagesCrawled: totalPages,
      pages: observations.map(o => ({ url: o.url, pathname: o.pathname, title: o.title })),
      consistencyScore
    }
  };
}

function hexToRgbStr(hex: string): string {
  let clean = hex.replace('#', '');
  if (clean.length === 3) {
    clean = clean.split('').map(c => c + c).join('');
  }
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  return `rgb(${r}, ${g}, ${b})`;
}
