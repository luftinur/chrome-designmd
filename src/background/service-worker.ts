// Service Worker for Chrome Extension Manifest V3

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab || !tab.id) return;

  const url = tab.url || '';

  // Cannot run on Chrome internal pages
  if (
    url.startsWith('chrome://') ||
    url.startsWith('chrome-extension://') ||
    url.startsWith('edge://') ||
    url.startsWith('about:')
  ) {
    console.warn('[Design System RE] Cannot run on internal browser pages:', url);
    return;
  }

  try {
    // Send toggle message to active tab content script
    await chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_PANEL' });
  } catch {
    // If content script is not yet injected or tab was not refreshed, inject content.js dynamically
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });

      // Send toggle message after dynamic injection
      setTimeout(async () => {
        try {
          await chrome.tabs.sendMessage(tab.id!, { type: 'TOGGLE_PANEL' });
        } catch (e) {
          console.error('[Design System RE] Retry toggle failed:', e);
        }
      }, 100);
    } catch (injectErr) {
      console.error('[Design System RE] Execute script failed:', injectErr);
    }
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'PING') {
    sendResponse({ status: 'PONG' });
  }
  return true;
});
