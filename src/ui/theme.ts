export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'ds-re-theme';
export const THEME_ATTR = 'data-ds-theme';

/**
 * Resolves the shadow host created in src/content/content.ts. The theme
 * attribute must land on the host element, not on an inner node, because
 * styles.css scopes overrides with :host([data-ds-theme="dark"]).
 */
function getHost(): HTMLElement | null {
  return document.getElementById('chrome-ds-re-root');
}

/**
 * `chrome.storage.local` keeps the preference global to the extension.
 * localStorage would be scoped to the host page's origin, so the panel would
 * pick a different theme on every site and could collide with site data.
 * Returns null outside an extension context so a failed guard degrades to
 * the default theme instead of throwing.
 */
function getStorageArea(): chrome.storage.StorageArea | null {
  return typeof chrome !== 'undefined' && chrome.storage?.local
    ? chrome.storage.local
    : null;
}

export function applyTheme(mode: ThemeMode): void {
  getHost()?.setAttribute(THEME_ATTR, mode);
}

export async function getStoredTheme(): Promise<ThemeMode | null> {
  try {
    const area = getStorageArea();
    if (!area) return null;
    const stored = (await area.get(STORAGE_KEY))[STORAGE_KEY];
    return stored === 'light' || stored === 'dark' ? stored : null;
  } catch {
    return null;
  }
}

export async function persistTheme(mode: ThemeMode): Promise<void> {
  try {
    await getStorageArea()?.set({ [STORAGE_KEY]: mode });
  } catch {
    // storage unavailable -- theme still applies for this session
  }
}

/**
 * Async because reading chrome.storage is a promise. Defaults to light until
 * the stored preference resolves; OffCanvasPanel applies it once hydrated.
 */
export async function resolveInitialTheme(): Promise<ThemeMode> {
  return (await getStoredTheme()) ?? 'light';
}

export function toggleTheme(current: ThemeMode): ThemeMode {
  return current === 'light' ? 'dark' : 'light';
}
