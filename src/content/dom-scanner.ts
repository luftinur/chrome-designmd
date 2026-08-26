export interface ScannedElement {
  element: HTMLElement;
  tagName: string;
  className: string;
  id: string;
  rect: DOMRect;
  computedStyle: CSSStyleDeclaration;
  hasText: boolean;
  textSnippet: string;
}

export function scanVisibleElements(root: HTMLElement = document.body): ScannedElement[] {
  const scanned: ScannedElement[] = [];
  const MAX_ELEMENTS = 1200;

  const ignoredTags = new Set([
    'SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH', 'META', 'LINK',
    'IFRAME', 'HEAD', 'HTML', 'TEMPLATE'
  ]);

  const treeWalker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT,
    {
      acceptNode(node: Node) {
        const el = node as HTMLElement;
        if (ignoredTags.has(el.tagName)) return NodeFilter.FILTER_REJECT;
        if (el.id === 'chrome-ds-re-root') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  let count = 0;
  while (treeWalker.nextNode() && count < MAX_ELEMENTS) {
    const el = treeWalker.currentNode as HTMLElement;
    
    // Check bounding rect
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;

    // Check computed visibility
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity || '1') === 0) {
      continue;
    }

    // Direct text content check (excluding children text)
    const directText = Array.from(el.childNodes)
      .filter(n => n.nodeType === Node.TEXT_NODE)
      .map(n => n.textContent?.trim() || '')
      .join(' ')
      .trim();

    const hasText = directText.length > 0 || ['h1','h2','h3','h4','h5','h6','p','span','a','button','label','input'].includes(el.tagName.toLowerCase());

    scanned.push({
      element: el,
      tagName: el.tagName.toLowerCase(),
      className: typeof el.className === 'string' ? el.className.trim() : '',
      id: el.id || '',
      rect,
      computedStyle: style,
      hasText,
      textSnippet: directText.substring(0, 30)
    });

    count++;
  }

  return scanned;
}
