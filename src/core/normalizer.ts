import { ColorToken, TypographyToken, SpacingToken, RadiusToken, ShadowToken, DesignSystemModel, ConfidenceLevel } from './types';
import { RawStyleObservations } from '../content/style-scanner';
import { CSSVariableToken, ComponentPattern } from './types';

export function getConfidenceLevel(score: number): ConfidenceLevel {
  if (score >= 0.90) return 'High';
  if (score >= 0.70) return 'Medium';
  return 'Low';
}

export function buildDesignSystemModel(
  url: string,
  rawStyles: RawStyleObservations,
  cssVariables: CSSVariableToken[],
  components: ComponentPattern[]
): DesignSystemModel {
  let domain = 'webpage';
  try {
    const urlObj = new URL(url);
    domain = urlObj.hostname;
    if (!domain || domain.includes('chrome-extension')) {
      domain = window.location.hostname || 'webpage';
    }
  } catch {
    domain = window.location.hostname || 'webpage';
  }

  // Process Colors
  const colors: ColorToken[] = [];
  let colorId = 1;
  const sortedColors = Array.from(rawStyles.colors.entries())
    .sort((a, b) => b[1].occurrences - a[1].occurrences)
    .slice(0, 30);

  for (const [hex, data] of sortedColors) {
    const rolesList = Array.from(data.roles) as Array<'primary' | 'secondary' | 'text' | 'background' | 'border' | 'accent'>;
    const confidence = Math.min(0.98, 0.70 + (data.occurrences / 50) * 0.28);
    colors.push({
      id: `color-${colorId++}`,
      hex,
      rgb: hexToRgbStr(hex),
      alpha: getHexAlpha(hex),
      occurrences: data.occurrences,
      roles: rolesList,
      confidence: parseFloat(confidence.toFixed(2)),
      confidenceLevel: getConfidenceLevel(confidence),
      source: 'computed',
      suggestedName: suggestColorName(hex, rolesList, colorId - 1)
    });
  }

  // Process Typography
  const typography: TypographyToken[] = [];
  let typeId = 1;
  const sortedType = Array.from(rawStyles.typography.values())
    .sort((a, b) => b.occurrences - a.occurrences)
    .slice(0, 15);

  for (const item of sortedType) {
    const confidence = Math.min(0.95, 0.75 + (item.occurrences / 30) * 0.20);
    const pxSize = parseFloat(item.fontSize);
    let category: TypographyToken['category'] = 'Body';

    if (item.tagNames.has('h1') || pxSize >= 32) category = 'Display';
    else if (item.tagNames.has('h2') || item.tagNames.has('h3') || item.tagNames.has('h4') || pxSize >= 20) category = 'Heading';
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
      suggestedName: `${category} ${item.fontSize}`
    });
  }

  // Process Spacing
  const spacing: SpacingToken[] = [];
  let spaceId = 1;
  const sortedSpacing = Array.from(rawStyles.spacing.values())
    .sort((a, b) => a.px - b.px);

  for (const item of sortedSpacing) {
    const confidence = Math.min(0.95, 0.70 + (item.occurrences / 40) * 0.25);
    spacing.push({
      id: `space-${spaceId++}`,
      value: item.value,
      pixelValue: item.px,
      occurrences: item.occurrences,
      sources: Array.from(item.sources),
      confidence: parseFloat(confidence.toFixed(2)),
      tokenName: `spacing-${item.px}`
    });
  }

  // Process Radius
  const radius: RadiusToken[] = [];
  let radId = 1;
  const sortedRadius = Array.from(rawStyles.radius.values())
    .sort((a, b) => a.px - b.px);

  for (const item of sortedRadius) {
    let name = `radius-${item.px}`;
    if (item.px >= 999) name = 'radius-full';
    else if (item.px <= 4) name = 'radius-sm';
    else if (item.px <= 8) name = 'radius-md';
    else if (item.px <= 16) name = 'radius-lg';

    radius.push({
      id: `rad-${radId++}`,
      value: item.value,
      pixelValue: item.px,
      occurrences: item.occurrences,
      confidence: 0.90,
      tokenName: name
    });
  }

  // Process Shadows
  const shadows: ShadowToken[] = [];
  let shdId = 1;
  const sortedShadows = Array.from(rawStyles.shadows.values())
    .sort((a, b) => b.occurrences - a.occurrences)
    .slice(0, 10);

  for (const item of sortedShadows) {
    shadows.push({
      id: `shd-${shdId++}`,
      boxShadow: item.boxShadow,
      occurrences: item.occurrences,
      confidence: 0.88,
      tokenName: `shadow-${shdId}`
    });
  }

  const totalTokens = colors.length + typography.length + spacing.length + radius.length + shadows.length + cssVariables.length;
  const hasCssVarsBonus = cssVariables.length > 0 ? 10 : 0;
  const qualityScore = Math.min(98, Math.max(65, 75 + Math.floor(totalTokens / 5) + hasCssVarsBonus));

  return {
    metadata: {
      url,
      domain,
      title: document.title || domain,
      timestamp: new Date().toISOString()
    },
    colors,
    typography,
    spacing,
    radius,
    shadows,
    cssVariables,
    components,
    qualityScore,
    summary: {
      totalColors: colors.length,
      totalTypography: typography.length,
      totalSpacing: spacing.length,
      totalRadius: radius.length,
      totalShadows: shadows.length,
      totalComponents: components.length,
      totalTokens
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

function getHexAlpha(hex: string): number {
  const clean = hex.replace('#', '');
  if (clean.length === 8) {
    const a = parseInt(clean.substring(6, 8), 16);
    return parseFloat((a / 255).toFixed(2));
  }
  return 1;
}

function suggestColorName(hex: string, roles: string[], index: number): string {
  if (hex === '#FFFFFF' || hex === '#FFF') return 'Background Pure White';
  if (hex === '#000000' || hex === '#000') return 'Text Pure Black';
  if (roles.includes('text') && index <= 3) return 'Text Primary';
  if (roles.includes('primary')) return `Brand Action ${index}`;
  if (roles.includes('background')) return `Surface Background ${index}`;
  if (roles.includes('border')) return `Border Neutral ${index}`;
  return `Color Token ${index}`;
}
