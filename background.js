/**
 * Background Service Worker - Beheert communicatie en badge updates
 */

// Cache voor pagina resultaten
const pageResults = new Map();

// Luister naar berichten van content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'pageAnalyzed' && sender.tab) {
    const tabId = sender.tab.id;
    const report = message.report;

    // Sla resultaat op
    pageResults.set(tabId, report);

    // Update badge
    updateBadge(tabId, report);
  }
  return true;
});

// Update de badge met het aantal gevonden technieken
function updateBadge(tabId, report) {
  if (!report) {
    chrome.action.setBadgeText({ tabId, text: '' });
    return;
  }

  const count = report.techniqueCount || 0;

  if (count === 0) {
    chrome.action.setBadgeText({ tabId, text: '' });
    return;
  }

  // Bepaal kleur op basis van score
  let color;
  const score = report.score || 0;

  if (score <= 40) {
    color = '#22c55e'; // Groen - laag
  } else if (score <= 60) {
    color = '#f59e0b'; // Oranje - gemiddeld
  } else if (score <= 80) {
    color = '#ea580c'; // Donker oranje - hoog
  } else {
    color = '#dc2626'; // Rood - zeer hoog
  }

  chrome.action.setBadgeBackgroundColor({ tabId, color });
  chrome.action.setBadgeText({
    tabId,
    text: count > 99 ? '99+' : count.toString()
  });
}

// Verwijder resultaten wanneer een tab wordt gesloten
chrome.tabs.onRemoved.addListener((tabId) => {
  pageResults.delete(tabId);
});

// Reset badge wanneer tab navigeert naar nieuwe pagina
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading') {
    // Reset badge tijdens laden
    chrome.action.setBadgeText({ tabId, text: '' });
    pageResults.delete(tabId);
  }
});

// Luister naar installatie/update events
chrome.runtime.onInstalled.addListener((details) => {
  console.log('[Persuasion Detector] Extensie geïnstalleerd/geüpdatet:', details.reason);

  // Stel standaard badge styling in
  chrome.action.setBadgeTextColor({ color: '#ffffff' });
});

// Maak resultaten beschikbaar voor popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getStoredReport') {
    const tabId = message.tabId;
    const report = pageResults.get(tabId);
    sendResponse({ report });
    return true;
  }
});
