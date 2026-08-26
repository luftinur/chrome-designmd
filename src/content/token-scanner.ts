import { CSSVariableToken } from '../core/types';

export function scanCSSVariables(): CSSVariableToken[] {
  const variables: CSSVariableToken[] = [];
  const visitedNames = new Set<string>();

  // 1. Inspect Computed Styles on Root Element (:root / html)
  const rootStyle = window.getComputedStyle(document.documentElement);
  // Note: getComputedStyle on :root in modern browsers can iterate custom properties
  for (let i = 0; i < rootStyle.length; i++) {
    const propName = rootStyle[i];
    if (propName.startsWith('--') && !visitedNames.has(propName)) {
      const val = rootStyle.getPropertyValue(propName).trim();
      if (val) {
        visitedNames.add(propName);
        variables.push({
          name: propName,
          value: val,
          type: classifyVariableType(propName, val),
          confidence: 1.0 // Explicit CSS variables have maximum confidence
        });
      }
    }
  }

  // 2. Inspect document stylesheets rules (safely ignoring CORS errors)
  try {
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        const rules = sheet.cssRules || sheet.rules;
        if (!rules) continue;
        for (const rule of Array.from(rules)) {
          if (rule instanceof CSSStyleRule) {
            const style = rule.style;
            for (let i = 0; i < style.length; i++) {
              const propName = style[i];
              if (propName.startsWith('--') && !visitedNames.has(propName)) {
                const val = style.getPropertyValue(propName).trim();
                if (val) {
                  visitedNames.add(propName);
                  variables.push({
                    name: propName,
                    value: val,
                    type: classifyVariableType(propName, val),
                    confidence: 1.0
                  });
                }
              }
            }
          }
        }
      } catch {
        // Ignore CORS restricted stylesheets
      }
    }
  } catch (err) {
    console.warn('[Design System RE] Could not read all document stylesheets:', err);
  }

  return variables;
}

function classifyVariableType(name: string, val: string): 'color' | 'typography' | 'spacing' | 'radius' | 'shadow' | 'unknown' {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('color') || lowerName.includes('bg') || lowerName.includes('text-col') || val.startsWith('#') || val.startsWith('rgb')) {
    return 'color';
  }
  if (lowerName.includes('font') || lowerName.includes('text') || lowerName.includes('line-height')) {
    return 'typography';
  }
  if (lowerName.includes('space') || lowerName.includes('spacing') || lowerName.includes('gap') || lowerName.includes('margin') || lowerName.includes('padding')) {
    return 'spacing';
  }
  if (lowerName.includes('radius') || lowerName.includes('rounded')) {
    return 'radius';
  }
  if (lowerName.includes('shadow')) {
    return 'shadow';
  }
  return 'unknown';
}
