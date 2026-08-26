import React from 'react';
import { createRoot, Root } from 'react-dom/client';
import { OffCanvasPanel } from '../ui/OffCanvasPanel';
import stylesText from '../ui/styles.css?inline';

let shadowHost: HTMLDivElement | null = null;
let shadowRoot: ShadowRoot | null = null;
let reactRoot: Root | null = null;
let isOpen = false;

function initShadowContainer() {
  if (shadowHost) return;

  try {
    console.log('[Design System RE] Mounting Shadow DOM Host...');
    shadowHost = document.createElement('div');
    shadowHost.id = 'chrome-ds-re-root';
    shadowHost.style.position = 'fixed';
    shadowHost.style.zIndex = '2147483647';
    shadowHost.style.top = '0';
    shadowHost.style.right = '0';
    shadowHost.style.bottom = '0';
    shadowHost.style.left = '0';
    shadowHost.style.pointerEvents = 'none';
    shadowHost.style.display = 'none';

    const parent = document.body || document.documentElement;
    parent.appendChild(shadowHost);

    // Attach Shadow DOM
    shadowRoot = shadowHost.attachShadow({ mode: 'open' });

    // Inject Tailwind Styles
    const styleEl = document.createElement('style');
    styleEl.textContent = stylesText;
    shadowRoot.appendChild(styleEl);

    // App Container
    const appContainer = document.createElement('div');
    appContainer.id = 'app-root';
    appContainer.style.width = '100%';
    appContainer.style.height = '100%';
    appContainer.style.position = 'relative';
    shadowRoot.appendChild(appContainer);

    reactRoot = createRoot(appContainer);
    console.log('[Design System RE] Shadow DOM Host mounted successfully.');
  } catch (err) {
    console.error('[Design System RE] Shadow DOM mount error:', err);
  }
}

function renderApp(open: boolean) {
  initShadowContainer();
  isOpen = open;

  console.log('[Design System RE] Rendering App with open =', open);

  if (shadowHost) {
    shadowHost.style.display = open ? 'block' : 'none';
    shadowHost.style.pointerEvents = open ? 'auto' : 'none';
  }

  if (reactRoot) {
    reactRoot.render(
      React.createElement(OffCanvasPanel, {
        isOpen,
        onClose: () => renderApp(false)
      })
    );
  }
}

// Listen for toggle messages from service worker
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  console.log('[Design System RE] Message received in content script:', message);
  if (message.type === 'TOGGLE_PANEL') {
    renderApp(!isOpen);
    sendResponse({ isOpen: !isOpen });
  }
  return true;
});

// Initial mount
initShadowContainer();
renderApp(false);
