/**
 * SDK Workbench Extension - Background Service Worker
 *
 * Handles extension lifecycle, message passing, and cross-tab communication.
 */

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    console.log("SDK Workbench extension installed");
  } else if (details.reason === "update") {
    console.log("SDK Workbench extension updated");
  }
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "SDK_DETECTED") {
    // Handle SDK detection on page
    console.log("SDK detected on tab:", sender.tab?.id);
    sendResponse({ success: true });
  }

  // Return true to indicate async response
  return true;
});

// Listen for tab updates to check for SDK presence
chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url) {
    // Could inject content script or check for SDK
  }
});

export {};
