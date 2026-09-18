import { CSSVariableToken } from './types';
import { normalizeColorToHex } from '../content/style-scanner';

const MAX_VAR_RESOLVE_DEPTH = 3;

const VAR_PRIORITY: RegExp[] = [
  /^(primary|brand|cta)/i,
  /(primary|brand|cta)/i,
  /(accent)/i,
  /(secondary)/i,
  /(text)/i,
  /(background|--bg|bg-)/i,
  /(surface)/i,
  /(border)/i,
  /(danger|error)/i,
  /(warning)/i,
  /(success)/i,
  /(info)/i
];

export interface RgbColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export function hexToRgb(hex: string): RgbColor {
  let clean = hex.replace('#', '');
  if (clean.length === 3) {
    clean = clean.split('').map(c => c + c).join('');
  }
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  let a = 1;
  if (clean.length === 8) {
    a = parseFloat((parseInt(clean.substring(6, 8), 16) / 255).toFixed(2));
  }
  return { r, g, b, a };
}

export function hexToRgbStr(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${r}, ${g}, ${b})`;
}

export function getHexAlpha(hex: string): number {
  return hexToRgb(hex).a;
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function isDarkColor(hex: string): boolean {
  return relativeLuminance(hex) < 0.3;
}

export function buildHexToVarNames(cssVariables: CSSVariableToken[]): Map<string, string[]> {
  const varValueMap = new Map<string, string>();
  for (const v of cssVariables) {
    varValueMap.set(v.name, v.value);
  }

  const resolveVarValue = (name: string, depth: number): string | null => {
    if (depth > MAX_VAR_RESOLVE_DEPTH) return null;
    const value = varValueMap.get(name);
    if (value === undefined) return null;
    const inner = value.trim();
    const varMatch = inner.match(/^var\(\s*(--[\w-]+)/);
    if (varMatch) return resolveVarValue(varMatch[1], depth + 1);
    return inner;
  };

  const result = new Map<string, string[]>();
  for (const v of cssVariables) {
    const resolved = resolveVarValue(v.name, 0);
    if (!resolved) continue;
    const hex = normalizeColorToHex(resolved);
    if (!hex) continue;
    const existing = result.get(hex);
    if (existing) existing.push(v.name);
    else result.set(hex, [v.name]);
  }
  return result;
}

export function pickBestVarName(varNames: string[]): string {
  if (varNames.length === 0) return '';
  for (const re of VAR_PRIORITY) {
    const hit = varNames.find(n => re.test(n));
    if (hit) return hit;
  }
  return varNames[0];
}

export function cleanVarName(name: string): string {
  const cleaned = name
    .replace(/^--/, '')
    .replace(/[^a-z0-9-]/gi, '-')
    .replace(/-+/g, '-')
    .toLowerCase();
  return cleaned.replace(/^-|-$/g, '') || name.replace(/^--/, '');
}

export interface DeriveTokenNameParams {
  hex: string;
  roles: Array<'primary' | 'secondary' | 'text' | 'background' | 'border' | 'accent'>;
  index: number;
  varNames?: string[];
}

export function deriveTokenName({ hex, roles, index, varNames = [] }: DeriveTokenNameParams): string {
  const bestVar = pickBestVarName(varNames);
  if (bestVar) return cleanVarName(bestVar);

  const dark = isDarkColor(hex);

  if (roles.includes('primary')) {
    return index <= 1 ? 'brand-primary' : `brand-primary-${index}`;
  }
  if (roles.includes('accent')) {
    return `accent-${index}`;
  }
  if (roles.includes('text')) {
    if (index <= 1) return 'text-primary';
    return dark ? `text-${index}` : `text-secondary-${index}`;
  }
  if (roles.includes('background')) {
    if (index === 1) return dark ? 'surface-dark' : 'surface';
    return dark ? `surface-dark-${index}` : `surface-${index}`;
  }
  if (roles.includes('secondary')) {
    return `secondary-${index}`;
  }
  if (roles.includes('border')) {
    return index === 1 ? 'border-default' : `border-${index}`;
  }
  return `color-token-${index}`;
}