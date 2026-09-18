export type ConfidenceLevel = 'High' | 'Medium' | 'Low';
export type TokenSource = 'explicit' | 'computed' | 'inferred' | 'ai';

export interface Metadata {
  url: string;
  domain: string;
  title: string;
  timestamp: string;
}

export interface ColorToken {
  id: string;
  hex: string;
  rgb: string;
  alpha: number;
  occurrences: number;
  roles: Array<'primary' | 'secondary' | 'text' | 'background' | 'border' | 'accent'>;
  confidence: number;
  confidenceLevel: ConfidenceLevel;
  source: TokenSource;
  suggestedName?: string;
  cssVariableName?: string;
}

export interface TypographyToken {
  id: string;
  fontFamily: string;
  fontSize: string;
  fontWeight: string | number;
  lineHeight: string;
  letterSpacing: string;
  occurrences: number;
  category: 'Display' | 'Heading' | 'Body' | 'Caption' | 'Label' | 'Button' | 'Navigation';
  confidence: number;
  suggestedName?: string;
}

export interface SpacingToken {
  id: string;
  value: string;
  pixelValue: number;
  occurrences: number;
  sources: Array<'margin' | 'padding' | 'gap'>;
  confidence: number;
  tokenName: string;
}

export interface RadiusToken {
  id: string;
  value: string;
  pixelValue: number;
  occurrences: number;
  confidence: number;
  tokenName: string;
}

export interface ShadowToken {
  id: string;
  boxShadow: string;
  occurrences: number;
  confidence: number;
  tokenName: string;
}

export interface CSSVariableToken {
  name: string;
  value: string;
  type: 'color' | 'typography' | 'spacing' | 'radius' | 'shadow' | 'unknown';
  confidence: number;
}

export interface ComponentPattern {
  id: string;
  name: string;
  type: string;
  occurrences: number;
  variants: string[];
  selectorSample: string;
  computedStyles: Record<string, string>;
  confidence: number;
}

export interface DesignSystemModel {
  metadata: Metadata;
  colors: ColorToken[];
  typography: TypographyToken[];
  spacing: SpacingToken[];
  radius: RadiusToken[];
  shadows: ShadowToken[];
  cssVariables: CSSVariableToken[];
  components: ComponentPattern[];
  qualityScore: number;
  summary: {
    totalColors: number;
    totalTypography: number;
    totalSpacing: number;
    totalRadius: number;
    totalShadows: number;
    totalComponents: number;
    totalTokens: number;
  };
}

export type AnalysisStatus = 'idle' | 'scanning' | 'analyzing' | 'generating' | 'ready' | 'error';
