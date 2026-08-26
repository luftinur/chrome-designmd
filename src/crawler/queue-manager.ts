export interface CrawlSettings {
  maxPages: number;
  maxDepth: number;
  crawlSpeedMs: number;
}

export interface DiscoveredLink {
  url: string;
  pathname: string;
  title?: string;
}

export function discoverInternalLinks(maxCount: number = 20): DiscoveredLink[] {
  const currentOrigin = window.location.origin;
  const discoveredMap = new Map<string, DiscoveredLink>();

  const anchors = Array.from(document.querySelectorAll('a[href]'));

  const ignoredExtensions = /\.(pdf|png|jpg|jpeg|gif|svg|webp|zip|tar|gz|mp4|mp3|css|js|json|xml|ico)$/i;
  const ignoredPaths = /\/(login|logout|signin|signout|auth|register|signup|api)\b/i;

  for (const anchor of anchors) {
    const rawHref = anchor.getAttribute('href');
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
      continue;
    }

    try {
      const parsedUrl = new URL(rawHref, currentOrigin);

      // Enforce same-origin constraint
      if (parsedUrl.origin !== currentOrigin) continue;

      // Filter out ignored file extensions & auth paths
      if (ignoredExtensions.test(parsedUrl.pathname) || ignoredPaths.test(parsedUrl.pathname)) continue;

      // Clean URL (remove hash & trailing slash variations for uniqueness)
      parsedUrl.hash = '';
      let cleanUrl = parsedUrl.href;
      if (cleanUrl.length > 1 && cleanUrl.endsWith('/')) {
        cleanUrl = cleanUrl.slice(0, -1);
      }

      if (!discoveredMap.has(cleanUrl)) {
        const textSnippet = anchor.textContent?.trim() || parsedUrl.pathname;
        discoveredMap.set(cleanUrl, {
          url: cleanUrl,
          pathname: parsedUrl.pathname || '/',
          title: textSnippet.substring(0, 30)
        });
      }

      if (discoveredMap.size >= maxCount) break;
    } catch {
      // Ignore invalid URLs
    }
  }

  return Array.from(discoveredMap.values());
}
