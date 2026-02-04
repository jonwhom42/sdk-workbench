/**
 * SDK Workbench Extension - Popup Script
 */

document.addEventListener("DOMContentLoaded", () => {
  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const openButton = document.getElementById("openWorkbench");

  // Check current tab for SDK
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const currentTab = tabs[0];
    if (currentTab?.id) {
      // For now, just show a placeholder status
      if (statusDot && statusText) {
        statusText.textContent = "SDK detection coming soon";
      }
    }
  });

  // Open full workbench button
  openButton?.addEventListener("click", () => {
    // TODO: Open the full workbench app
    chrome.tabs.create({ url: "http://localhost:3000" });
  });
});
