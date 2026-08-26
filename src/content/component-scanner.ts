import { ComponentPattern } from '../core/types';
import { ScannedElement } from './dom-scanner';

export function detectComponents(elements: ScannedElement[]): ComponentPattern[] {
  const patterns: Map<string, {
    type: string;
    occurrences: number;
    classes: Set<string>;
    sampleSelector: string;
    computedStyles: Record<string, string>;
  }> = new Map();

  for (const item of elements) {
    const tag = item.tagName;
    const cls = item.className;
    const lowerCls = cls.toLowerCase();
    const style = item.computedStyle;

    let componentType: string | null = null;

    // Detect Button
    if (tag === 'button' || lowerCls.includes('btn') || lowerCls.includes('button')) {
      componentType = 'Button';
    }
    // Detect Input / Textarea / Select
    else if (tag === 'input' || tag === 'textarea' || tag === 'select' || lowerCls.includes('input') || lowerCls.includes('form-control')) {
      componentType = 'Input Field';
    }
    // Detect Badge / Tag
    else if (lowerCls.includes('badge') || lowerCls.includes('tag') || lowerCls.includes('chip') || lowerCls.includes('pill')) {
      componentType = 'Badge / Chip';
    }
    // Detect Card
    else if (lowerCls.includes('card') || lowerCls.includes('panel') || lowerCls.includes('box') || (style.borderRadius !== '0px' && style.boxShadow !== 'none' && item.rect.width > 200)) {
      componentType = 'Card Container';
    }
    // Detect Navigation / Header / Footer
    else if (tag === 'nav' || tag === 'header' || tag === 'footer' || lowerCls.includes('nav') || lowerCls.includes('menu') || lowerCls.includes('navbar')) {
      componentType = 'Navigation Bar';
    }
    // Detect Modal / Dialog
    else if (tag === 'dialog' || lowerCls.includes('modal') || lowerCls.includes('dialog') || lowerCls.includes('popup')) {
      componentType = 'Modal Dialog';
    }
    // Detect Avatar
    else if (lowerCls.includes('avatar') || (tag === 'img' && style.borderRadius === '9999px')) {
      componentType = 'Avatar';
    }

    if (componentType) {
      const existing = patterns.get(componentType);
      const selector = tag + (cls ? `.${cls.split(' ')[0]}` : item.id ? `#${item.id}` : '');
      
      if (existing) {
        existing.occurrences++;
        if (cls) existing.classes.add(cls);
      } else {
        patterns.set(componentType, {
          type: componentType,
          occurrences: 1,
          classes: new Set(cls ? [cls] : []),
          sampleSelector: selector,
          computedStyles: {
            display: style.display,
            padding: style.padding,
            borderRadius: style.borderRadius,
            backgroundColor: style.backgroundColor,
            color: style.color,
            fontSize: style.fontSize,
          }
        });
      }
    }
  }

  const results: ComponentPattern[] = [];
  let idCounter = 1;

  for (const [type, data] of patterns.entries()) {
    results.push({
      id: `comp-${idCounter++}`,
      name: type,
      type: type,
      occurrences: data.occurrences,
      variants: Array.from(data.classes).slice(0, 5),
      selectorSample: data.sampleSelector,
      computedStyles: data.computedStyles,
      confidence: data.occurrences > 3 ? 0.92 : 0.75
    });
  }

  return results;
}
