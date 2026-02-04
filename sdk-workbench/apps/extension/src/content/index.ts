/**
 * SDK Workbench Extension - Content Script
 *
 * Injected into web pages to detect and interact with the Unified WebSDK.
 */

// Check for SDK presence on the page
function checkForSDK(): boolean {
  // The Unified WebSDK exposes itself on the window object
  const win = window as Window & { vfs?: unknown; verintXM?: unknown };
  return !!(win.vfs || win.verintXM);
}

// Initialize content script
function init(): void {
  // Wait for page to fully load
  if (document.readyState === "complete") {
    onPageReady();
  } else {
    window.addEventListener("load", onPageReady);
  }
}

function onPageReady(): void {
  const hasSDK = checkForSDK();

  if (hasSDK) {
    // Notify background script that SDK is detected
    chrome.runtime.sendMessage({ type: "SDK_DETECTED" }).catch(() => {
      // Extension context may be invalidated
    });
  }
}

// Start the content script
init();

export {};
