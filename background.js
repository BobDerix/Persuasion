/**
 * Background Service Worker - Beheert communicatie, badge updates, timers en notificaties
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

  if (message.action === 'getStoredReport') {
    const tabId = message.tabId;
    const report = pageResults.get(tabId);
    sendResponse({ report });
    return true;
  }

  if (message.action === 'scheduleWishlistReminder') {
    scheduleWishlistReminder(message.item);
    sendResponse({ success: true });
    return true;
  }

  if (message.action === 'getWishlist') {
    getWishlist().then(wishlist => sendResponse({ wishlist }));
    return true;
  }

  if (message.action === 'removeFromWishlist') {
    removeFromWishlist(message.url).then(() => sendResponse({ success: true }));
    return true;
  }

  if (message.action === 'getBudgetStats') {
    getBudgetStats().then(stats => sendResponse(stats));
    return true;
  }

  if (message.action === 'recordPurchase') {
    recordPurchase(message.purchase).then(() => sendResponse({ success: true }));
    return true;
  }

  if (message.action === 'getStats') {
    getStatistics().then(stats => sendResponse(stats));
    return true;
  }

  if (message.action === 'getSettings') {
    getSettings().then(settings => sendResponse(settings));
    return true;
  }

  if (message.action === 'saveSettings') {
    saveSettings(message.settings).then(() => sendResponse({ success: true }));
    return true;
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

// ========================================
// Wishlist & Cooling-off Management
// ========================================

/**
 * Plant een herinnering voor een wishlist item
 */
async function scheduleWishlistReminder(item) {
  const alarmName = `wishlist_${encodeURIComponent(item.url)}`;
  const availableAt = new Date(item.availableAt).getTime();
  const now = Date.now();

  // Bereken tijd tot beschikbaar
  const delayInMinutes = Math.max(1, (availableAt - now) / (1000 * 60));

  // Maak alarm aan
  await chrome.alarms.create(alarmName, {
    delayInMinutes: delayInMinutes
  });

  console.log(`[Mindful Shopping] Herinnering gepland voor: ${item.title} in ${Math.round(delayInMinutes)} minuten`);
}

/**
 * Haalt wishlist op
 */
async function getWishlist() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['wishlist'], (result) => {
      const wishlist = result.wishlist || [];

      // Update beschikbaarheid
      const now = new Date().toISOString();
      const updated = wishlist.map(item => ({
        ...item,
        isAvailable: item.availableAt <= now
      }));

      resolve(updated);
    });
  });
}

/**
 * Verwijdert item van wishlist
 */
async function removeFromWishlist(url) {
  return new Promise((resolve) => {
    chrome.storage.local.get(['wishlist'], (result) => {
      const wishlist = result.wishlist || [];
      const filtered = wishlist.filter(item => item.url !== url);
      chrome.storage.local.set({ wishlist: filtered }, resolve);

      // Verwijder bijbehorende alarm
      const alarmName = `wishlist_${encodeURIComponent(url)}`;
      chrome.alarms.clear(alarmName);
    });
  });
}

// Luister naar alarm events
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name.startsWith('wishlist_')) {
    const url = decodeURIComponent(alarm.name.replace('wishlist_', ''));
    await handleWishlistReminder(url);
  }

  if (alarm.name === 'checkWishlistReminders') {
    await checkAllWishlistReminders();
  }
});

/**
 * Behandelt wishlist herinnering
 */
async function handleWishlistReminder(url) {
  const wishlist = await getWishlist();
  const item = wishlist.find(w => w.url === url);

  if (item && !item.notified) {
    // Toon notificatie
    chrome.notifications.create(`wishlist_ready_${Date.now()}`, {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: '💝 Afkoelperiode voorbij!',
      message: `"${item.title}" staat nu op je verlanglijstje. Ben je nog steeds geïnteresseerd?`,
      buttons: [
        { title: 'Bekijk item' },
        { title: 'Verwijder van lijst' }
      ],
      requireInteraction: true
    });

    // Markeer als genotificeerd
    await markItemNotified(url);
  }
}

/**
 * Markeert item als genotificeerd
 */
async function markItemNotified(url) {
  return new Promise((resolve) => {
    chrome.storage.local.get(['wishlist'], (result) => {
      const wishlist = result.wishlist || [];
      const updated = wishlist.map(item =>
        item.url === url ? { ...item, notified: true } : item
      );
      chrome.storage.local.set({ wishlist: updated }, resolve);
    });
  });
}

/**
 * Checkt alle wishlist items voor reminders
 */
async function checkAllWishlistReminders() {
  const wishlist = await getWishlist();
  const now = new Date().toISOString();

  for (const item of wishlist) {
    if (item.availableAt <= now && !item.notified) {
      await handleWishlistReminder(item.url);
    }
  }
}

// Luister naar notificatie button clicks
chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
  if (notificationId.startsWith('wishlist_ready_')) {
    // Extract URL from notification - we need to track this differently
    // For now, just handle the general case
    if (buttonIndex === 0) {
      // Bekijk item - open popup
      chrome.action.openPopup();
    } else if (buttonIndex === 1) {
      // Verwijder van lijst - will be handled in popup
      chrome.notifications.clear(notificationId);
    }
  }
});

// ========================================
// Budget Tracking
// ========================================

/**
 * Haalt budget statistieken op
 */
async function getBudgetStats() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['purchases', 'mindfulSettings'], (result) => {
      const purchases = result.purchases || [];
      const settings = result.mindfulSettings || {};
      const monthlyBudget = settings.monthlyBudget || 0;

      // Filter aankopen van deze maand
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const monthlyPurchases = purchases.filter(p =>
        new Date(p.timestamp) >= startOfMonth
      );

      const spent = monthlyPurchases.reduce((sum, p) => sum + (p.amount || 0), 0);
      const remaining = monthlyBudget > 0 ? monthlyBudget - spent : null;
      const percentUsed = monthlyBudget > 0 ? Math.round((spent / monthlyBudget) * 100) : 0;

      resolve({
        monthlyBudget,
        spent,
        remaining,
        percentUsed,
        purchaseCount: monthlyPurchases.length,
        purchases: monthlyPurchases.slice(-10).reverse() // Laatste 10
      });
    });
  });
}

/**
 * Registreert een aankoop
 */
async function recordPurchase(purchase) {
  return new Promise((resolve) => {
    chrome.storage.local.get(['purchases'], (result) => {
      const purchases = result.purchases || [];

      purchases.push({
        ...purchase,
        timestamp: new Date().toISOString()
      });

      // Bewaar laatste 500 aankopen
      const trimmed = purchases.slice(-500);
      chrome.storage.local.set({ purchases: trimmed }, resolve);
    });
  });
}

// ========================================
// Statistics
// ========================================

/**
 * Haalt statistieken op
 */
async function getStatistics() {
  return new Promise((resolve) => {
    chrome.storage.local.get([
      'wishlist',
      'purchases',
      'reflectionHistory',
      'persuasionStats'
    ], (result) => {
      const wishlist = result.wishlist || [];
      const purchases = result.purchases || [];
      const reflections = result.reflectionHistory || [];
      const persuasionStats = result.persuasionStats || {};

      // Bereken "voorkomen" aankopen
      const preventedPurchases = reflections.filter(r => {
        // Als er een reflection was maar geen bijbehorende aankoop
        const hadPurchase = purchases.some(p =>
          p.url === r.url &&
          new Date(p.timestamp) > new Date(r.timestamp) &&
          new Date(p.timestamp) - new Date(r.timestamp) < 3600000 // binnen 1 uur
        );
        return !hadPurchase;
      });

      // Geschatte besparingen
      const estimatedSavings = preventedPurchases.reduce((sum, r) =>
        sum + (r.productInfo?.price || 0), 0
      );

      resolve({
        totalReflections: reflections.length,
        preventedPurchases: preventedPurchases.length,
        estimatedSavings,
        wishlistItems: wishlist.length,
        totalPurchases: purchases.length,
        persuasionTechniquesDetected: Object.keys(persuasionStats).length
      });
    });
  });
}

// ========================================
// Settings
// ========================================

const defaultSettings = {
  enabled: true,
  coolingOffPeriod: 24,
  strictnessLevel: 'medium',
  monthlyBudget: 0,
  whitelist: [],
  showReflectionQuestions: true,
  showPersuasionWarnings: true,
  blockCheckout: false
};

/**
 * Haalt instellingen op
 */
async function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['mindfulSettings'], (result) => {
      resolve({ ...defaultSettings, ...result.mindfulSettings });
    });
  });
}

/**
 * Slaat instellingen op
 */
async function saveSettings(settings) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ mindfulSettings: settings }, resolve);
  });
}

// ========================================
// Installation & Lifecycle
// ========================================

// Luister naar installatie/update events
chrome.runtime.onInstalled.addListener((details) => {
  console.log('[Mindful Shopping] Extensie geïnstalleerd/geüpdatet:', details.reason);

  // Stel standaard badge styling in
  chrome.action.setBadgeTextColor({ color: '#ffffff' });

  // Initialiseer standaard instellingen als nieuw
  if (details.reason === 'install') {
    chrome.storage.local.set({ mindfulSettings: defaultSettings });
  }

  // Start periodieke check voor wishlist reminders
  chrome.alarms.create('checkWishlistReminders', {
    periodInMinutes: 5 // Check elke 5 minuten
  });
});

// Zorg dat alarms actief blijven
chrome.runtime.onStartup.addListener(() => {
  // Herstart periodieke check
  chrome.alarms.create('checkWishlistReminders', {
    periodInMinutes: 5
  });

  // Check direct of er items beschikbaar zijn
  checkAllWishlistReminders();
});

console.log('[Mindful Shopping] Background service worker geladen');
