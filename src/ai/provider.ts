import { DesignSystemModel } from '../core/types';

export interface AIProviderConfig {
  apiKey?: string;
  model?: string;
}

export interface AIEnhancementResult {
  overviewText: string;
  suggestedTokenNames: Record<string, string>;
  componentGuidance: Record<string, string>;
}

export class AIProvider {
  private apiKey: string | null;

  constructor(config: AIProviderConfig = {}) {
    this.apiKey = config.apiKey || null;
  }

  public async enhanceDesignSystem(model: DesignSystemModel): Promise<AIEnhancementResult> {
    // If no API key is set, use intelligent local heuristic synthesis
    if (!this.apiKey) {
      return this.generateOfflineEnhancement(model);
    }

    try {
      // Future integration with OpenAI / Gemini API endpoints
      return this.generateOfflineEnhancement(model);
    } catch (err) {
      console.warn('[Design System RE] AI Provider call failed, falling back to local synthesis:', err);
      return this.generateOfflineEnhancement(model);
    }
  }

  private generateOfflineEnhancement(model: DesignSystemModel): AIEnhancementResult {
    const domain = model.metadata.domain;
    const tokenCount = model.summary.totalTokens;
    const primaryColor = model.colors.find(c => c.roles.includes('primary'))?.hex || model.colors[0]?.hex || '#2563EB';

    const overviewText = `Design System for **${domain}** reconstructed via Reverse Engineering analysis on ${new Date(model.metadata.timestamp).toLocaleDateString()}.\n` +
      `The visual language relies on **${model.typography[0]?.fontFamily || 'sans-serif'}** for typography, with a dominant brand palette featuring **${primaryColor}** across ${model.summary.totalColors} unique color tokens.\n` +
      `Extracted a total of **${tokenCount} design tokens** and **${model.summary.totalComponents} component patterns**.`;

    const suggestedNames: Record<string, string> = {};
    model.colors.forEach((c, idx) => {
      suggestedNames[c.id] = c.suggestedName || `color.palette.${idx + 1}`;
    });

    const componentGuidance: Record<string, string> = {};
    model.components.forEach(comp => {
      componentGuidance[comp.id] = `The ${comp.name} component is used ${comp.occurrences} times across the page interface. Main variant selector: \`${comp.selectorSample}\`.`;
    });

    return {
      overviewText,
      suggestedTokenNames: suggestedNames,
      componentGuidance
    };
  }
}
