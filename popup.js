/**
 * Popup Script - Beheert de extensie popup interface
 */

class PopupController {
  constructor() {
    this.report = null;
    this.currentTechnique = null;
    this.settings = null;
    this.wishlist = [];
    this.budgetStats = null;

    this.elements = {
      // Tab navigation
      tabBtns: document.querySelectorAll('.tab-btn'),
      tabPanes: document.querySelectorAll('.tab-pane'),

      // Detection tab
      loading: document.getElementById('loading'),
      results: document.getElementById('results'),
      error: document.getElementById('error'),
      errorMessage: document.getElementById('errorMessage'),
      retryBtn: document.getElementById('retryBtn'),
      scoreCircle: document.getElementById('scoreCircle'),
      scoreValue: document.getElementById('scoreValue'),
      scoreLabel: document.getElementById('scoreLabel'),
      techniqueCount: document.getElementById('techniqueCount'),
      matchCount: document.getElementById('matchCount'),
      techniquesList: document.getElementById('techniquesList'),
      noTechniques: document.getElementById('noTechniques'),
      shopStatus: document.getElementById('shopStatus'),
      shopText: document.getElementById('shopText'),

      // Modal
      modal: document.getElementById('detailModal'),
      modalClose: document.getElementById('modalClose'),
      modalIcon: document.getElementById('modalIcon'),
      modalTitle: document.getElementById('modalTitle'),
      modalDescription: document.getElementById('modalDescription'),
      modalMatches: document.getElementById('modalMatches'),
      highlightBtn: document.getElementById('highlightBtn'),

      // Wishlist tab
      wishlistBadge: document.getElementById('wishlistBadge'),
      wishlistEmpty: document.getElementById('wishlistEmpty'),
      wishlistItems: document.getElementById('wishlistItems'),
      preventedCount: document.getElementById('preventedCount'),
      savedAmount: document.getElementById('savedAmount'),

      // Budget tab
      currentMonth: document.getElementById('currentMonth'),
      budgetCircle: document.getElementById('budgetCircle'),
      budgetProgress: document.getElementById('budgetProgress'),
      budgetSpent: document.getElementById('budgetSpent'),
      budgetLimit: document.getElementById('budgetLimit'),
      budgetRemaining: document.getElementById('budgetRemaining'),
      budgetInfo: document.getElementById('budgetInfo'),
      budgetNoLimit: document.getElementById('budgetNoLimit'),
      setBudgetBtn: document.getElementById('setBudgetBtn'),
      recentList: document.getElementById('recentList'),

      // Settings tab
      settingEnabled: document.getElementById('settingEnabled'),
      settingStrictness: document.getElementById('settingStrictness'),
      settingCooling: document.getElementById('settingCooling'),
      settingBudget: document.getElementById('settingBudget'),
      settingReflection: document.getElementById('settingReflection'),
      settingPersuasion: document.getElementById('settingPersuasion'),
      settingWhitelist: document.getElementById('settingWhitelist'),
      saveSettingsBtn: document.getElementById('saveSettingsBtn')
    };

    this.bindEvents();
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.analyze();
    this.loadWishlist();
    this.loadBudgetStats();
    this.loadStatistics();
    this.updateMonthDisplay();
  }

  bindEvents() {
    // Tab navigation
    this.elements.tabBtns.forEach(btn => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
    });

    // Detection tab
    this.elements.retryBtn?.addEventListener('click', () => this.analyze());
    this.elements.modalClose?.addEventListener('click', () => this.closeModal());
    this.elements.highlightBtn?.addEventListener('click', () => this.toggleHighlight());
    this.elements.modal?.addEventListener('click', (e) => {
      if (e.target === this.elements.modal) this.closeModal();
    });

    // Budget tab
    this.elements.setBudgetBtn?.addEventListener('click', () => this.switchTab('settings'));

    // Settings tab
    this.elements.saveSettingsBtn?.addEventListener('click', () => this.saveSettings());
  }

  // ========================================
  // Tab Navigation
  // ========================================

  switchTab(tabId) {
    // Update tab buttons
    this.elements.tabBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });

    // Update tab panes
    this.elements.tabPanes.forEach(pane => {
      pane.classList.toggle('active', pane.id === `tab-${tabId}`);
    });

    // Load tab-specific data
    if (tabId === 'wishlist') {
      this.loadWishlist();
      this.loadStatistics();
    } else if (tabId === 'budget') {
      this.loadBudgetStats();
    } else if (tabId === 'settings') {
      this.populateSettings();
    }
  }

  // ========================================
  // Detection Tab
  // ========================================

  async analyze() {
    this.showLoading();

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      if (!tab) {
        throw new Error('Kan de huidige tab niet vinden.');
      }

      if (tab.url?.startsWith('chrome://') ||
          tab.url?.startsWith('chrome-extension://') ||
          tab.url?.startsWith('about:')) {
        throw new Error('Deze extensie werkt niet op browser-interne pagina\'s.');
      }

      const response = await chrome.tabs.sendMessage(tab.id, { action: 'analyze' });

      if (response) {
        this.report = response;
        this.showResults();
      } else {
        throw new Error('Geen respons van de pagina ontvangen.');
      }
    } catch (error) {
      console.error('Analyse error:', error);

      if (error.message?.includes('Could not establish connection') ||
          error.message?.includes('Receiving end does not exist')) {
        try {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['persuasion-patterns.js', 'shopping-detector.js', 'content.js', 'mindful-shopping.js']
          });

          const response = await chrome.tabs.sendMessage(tab.id, { action: 'analyze' });
          if (response) {
            this.report = response;
            this.showResults();
            return;
          }
        } catch (injectError) {
          console.error('Inject error:', injectError);
        }
      }

      this.showError(error.message || 'Er is een fout opgetreden bij de analyse.');
    }
  }

  showLoading() {
    this.elements.loading?.classList.remove('hidden');
    this.elements.results?.classList.add('hidden');
    this.elements.error?.classList.add('hidden');
  }

  showResults() {
    this.elements.loading?.classList.add('hidden');
    this.elements.results?.classList.remove('hidden');
    this.elements.error?.classList.add('hidden');

    this.renderScore();
    this.renderStats();
    this.renderTechniques();
    this.updateShopStatus();
  }

  showError(message) {
    this.elements.loading?.classList.add('hidden');
    this.elements.results?.classList.add('hidden');
    this.elements.error?.classList.remove('hidden');
    if (this.elements.errorMessage) {
      this.elements.errorMessage.textContent = message;
    }
  }

  renderScore() {
    if (!this.report) return;

    const { score, scoreLabel } = this.report;

    this.animateValue(this.elements.scoreValue, 0, score, 1000);

    if (this.elements.scoreLabel) {
      this.elements.scoreLabel.textContent = scoreLabel.label;
    }

    if (this.elements.scoreCircle) {
      this.elements.scoreCircle.className = `score-circle ${scoreLabel.class}`;
    }
  }

  renderStats() {
    if (!this.report) return;

    if (this.elements.techniqueCount) {
      this.elements.techniqueCount.textContent = this.report.techniqueCount;
    }
    if (this.elements.matchCount) {
      this.elements.matchCount.textContent = this.report.totalMatches;
    }
  }

  renderTechniques() {
    if (!this.report || !this.elements.techniquesList) return;

    const techniques = this.report.techniques;
    const techniqueKeys = Object.keys(techniques);

    if (techniqueKeys.length === 0) {
      this.elements.techniquesList.classList.add('hidden');
      this.elements.noTechniques?.classList.remove('hidden');
      return;
    }

    this.elements.techniquesList.classList.remove('hidden');
    this.elements.noTechniques?.classList.add('hidden');

    techniqueKeys.sort((a, b) => techniques[b].count - techniques[a].count);

    this.elements.techniquesList.innerHTML = techniqueKeys.map(key => {
      const tech = techniques[key];
      return `
        <div class="technique-card" data-technique="${key}" style="--technique-color: ${tech.color}">
          <div class="technique-header">
            <span class="technique-icon">${tech.icon}</span>
            <div class="technique-info">
              <h3 class="technique-name">${tech.name}</h3>
              <span class="technique-name-en">${tech.nameEn}</span>
            </div>
            <span class="technique-count">${tech.count}</span>
          </div>
          <p class="technique-description">${tech.description}</p>
        </div>
      `;
    }).join('');

    this.elements.techniquesList.querySelectorAll('.technique-card').forEach(card => {
      card.addEventListener('click', () => {
        const key = card.dataset.technique;
        this.openModal(key);
      });
    });
  }

  updateShopStatus() {
    // Try to get shop detection status from content script
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (!tabs[0]) return;

      try {
        const response = await chrome.tabs.sendMessage(tabs[0].id, { action: 'getShopStatus' });
        if (response?.isShop) {
          this.elements.shopStatus?.classList.add('shop-detected');
          if (this.elements.shopText) {
            this.elements.shopText.textContent = response.isCheckout
              ? '🛒 Checkout pagina gedetecteerd'
              : `🏪 Webshop: ${response.domain}`;
          }
        }
      } catch (e) {
        // Ignore errors
      }
    });
  }

  openModal(techniqueKey) {
    if (!this.report?.techniques[techniqueKey]) return;

    this.currentTechnique = techniqueKey;
    const tech = this.report.techniques[techniqueKey];

    if (this.elements.modalIcon) this.elements.modalIcon.textContent = tech.icon;
    if (this.elements.modalTitle) this.elements.modalTitle.textContent = tech.name;
    if (this.elements.modalDescription) this.elements.modalDescription.textContent = tech.description;

    if (this.elements.modalMatches) {
      this.elements.modalMatches.innerHTML = tech.matches.map(match => `
        <li>
          <span class="match-text">"${this.escapeHtml(match.text)}"</span>
          <span class="match-context">${this.escapeHtml(match.context)}</span>
        </li>
      `).join('');
    }

    if (this.elements.highlightBtn) {
      this.elements.highlightBtn.classList.remove('active');
      this.elements.highlightBtn.innerHTML = '<span>🔦</span> Markeer op pagina';
    }

    this.elements.modal?.classList.remove('hidden');
  }

  closeModal() {
    this.elements.modal?.classList.add('hidden');
    this.currentTechnique = null;
    this.removeHighlights();
  }

  async toggleHighlight() {
    if (!this.currentTechnique) return;

    const btn = this.elements.highlightBtn;
    const isActive = btn?.classList.contains('active');

    if (isActive) {
      await this.removeHighlights();
      if (btn) {
        btn.classList.remove('active');
        btn.innerHTML = '<span>🔦</span> Markeer op pagina';
      }
    } else {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        await chrome.tabs.sendMessage(tab.id, {
          action: 'highlight',
          technique: this.currentTechnique
        });

        if (btn) {
          btn.classList.add('active');
          btn.innerHTML = '<span>✓</span> Markeringen verwijderen';
        }
      } catch (error) {
        console.error('Highlight error:', error);
      }
    }
  }

  async removeHighlights() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await chrome.tabs.sendMessage(tab.id, { action: 'removeHighlights' });
    } catch (error) {
      console.error('Remove highlights error:', error);
    }
  }

  // ========================================
  // Wishlist Tab
  // ========================================

  async loadWishlist() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getWishlist' });
      this.wishlist = response?.wishlist || [];
      this.renderWishlist();
      this.updateWishlistBadge();
    } catch (error) {
      console.error('Wishlist error:', error);
    }
  }

  renderWishlist() {
    if (this.wishlist.length === 0) {
      this.elements.wishlistEmpty?.classList.remove('hidden');
      this.elements.wishlistItems?.classList.add('hidden');
      return;
    }

    this.elements.wishlistEmpty?.classList.add('hidden');
    this.elements.wishlistItems?.classList.remove('hidden');

    this.elements.wishlistItems.innerHTML = this.wishlist.map(item => {
      const addedDate = new Date(item.addedAt);
      const availableDate = new Date(item.availableAt);
      const now = new Date();
      const isAvailable = now >= availableDate;

      const timeRemaining = isAvailable
        ? 'Beschikbaar!'
        : this.formatTimeRemaining(availableDate - now);

      return `
        <div class="wishlist-item ${isAvailable ? 'available' : 'waiting'}">
          <div class="wishlist-item-image">
            ${item.image
              ? `<img src="${item.image}" alt="${this.escapeHtml(item.title)}">`
              : '<span class="placeholder-img">📦</span>'
            }
          </div>
          <div class="wishlist-item-info">
            <h4 class="wishlist-item-title">${this.escapeHtml(item.title || 'Onbekend product')}</h4>
            <p class="wishlist-item-domain">${item.domain}</p>
            ${item.price ? `<p class="wishlist-item-price">€${item.price.toFixed(2)}</p>` : ''}
            <p class="wishlist-item-time ${isAvailable ? 'time-ready' : 'time-waiting'}">
              ${isAvailable ? '✓ ' : '⏳ '}${timeRemaining}
            </p>
          </div>
          <div class="wishlist-item-actions">
            ${isAvailable
              ? `<a href="${item.url}" target="_blank" class="btn-small btn-visit">Bekijken</a>`
              : ''
            }
            <button class="btn-small btn-remove" data-url="${this.escapeHtml(item.url)}">Verwijder</button>
          </div>
        </div>
      `;
    }).join('');

    // Bind remove buttons
    this.elements.wishlistItems.querySelectorAll('.btn-remove').forEach(btn => {
      btn.addEventListener('click', async () => {
        await this.removeFromWishlist(btn.dataset.url);
      });
    });
  }

  async removeFromWishlist(url) {
    try {
      await chrome.runtime.sendMessage({ action: 'removeFromWishlist', url });
      await this.loadWishlist();
    } catch (error) {
      console.error('Remove wishlist error:', error);
    }
  }

  updateWishlistBadge() {
    const count = this.wishlist.length;
    if (this.elements.wishlistBadge) {
      this.elements.wishlistBadge.textContent = count;
      this.elements.wishlistBadge.classList.toggle('hidden', count === 0);
    }
  }

  formatTimeRemaining(ms) {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `Nog ${days} dag${days > 1 ? 'en' : ''}`;
    } else if (hours > 0) {
      return `Nog ${hours}u ${minutes}m`;
    } else {
      return `Nog ${minutes} minuten`;
    }
  }

  // ========================================
  // Statistics
  // ========================================

  async loadStatistics() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getStats' });
      if (response) {
        if (this.elements.preventedCount) {
          this.elements.preventedCount.textContent = response.preventedPurchases || 0;
        }
        if (this.elements.savedAmount) {
          this.elements.savedAmount.textContent = `€${(response.estimatedSavings || 0).toFixed(0)}`;
        }
      }
    } catch (error) {
      console.error('Stats error:', error);
    }
  }

  // ========================================
  // Budget Tab
  // ========================================

  async loadBudgetStats() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getBudgetStats' });
      this.budgetStats = response;
      this.renderBudget();
    } catch (error) {
      console.error('Budget error:', error);
    }
  }

  renderBudget() {
    if (!this.budgetStats) return;

    const { monthlyBudget, spent, remaining, percentUsed, purchases } = this.budgetStats;

    // Update spent amount
    if (this.elements.budgetSpent) {
      this.elements.budgetSpent.textContent = `€${spent.toFixed(0)}`;
    }

    if (monthlyBudget > 0) {
      // Show budget info
      this.elements.budgetInfo?.classList.remove('hidden');
      this.elements.budgetNoLimit?.classList.add('hidden');

      if (this.elements.budgetLimit) {
        this.elements.budgetLimit.textContent = `€${monthlyBudget}`;
      }
      if (this.elements.budgetRemaining) {
        this.elements.budgetRemaining.textContent = remaining >= 0
          ? `€${remaining.toFixed(0)}`
          : `-€${Math.abs(remaining).toFixed(0)}`;
        this.elements.budgetRemaining.classList.toggle('over-budget', remaining < 0);
      }

      // Update progress circle
      this.updateBudgetProgress(percentUsed);
    } else {
      // Show no budget message
      this.elements.budgetInfo?.classList.add('hidden');
      this.elements.budgetNoLimit?.classList.remove('hidden');
    }

    // Render recent purchases
    this.renderRecentPurchases(purchases);
  }

  updateBudgetProgress(percent) {
    const progress = this.elements.budgetProgress;
    if (!progress) return;

    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (Math.min(percent, 100) / 100) * circumference;

    progress.style.strokeDasharray = circumference;
    progress.style.strokeDashoffset = offset;

    // Color based on usage
    if (percent >= 100) {
      progress.style.stroke = '#ef4444'; // Red
    } else if (percent >= 75) {
      progress.style.stroke = '#f59e0b'; // Orange
    } else {
      progress.style.stroke = '#22c55e'; // Green
    }
  }

  renderRecentPurchases(purchases) {
    if (!this.elements.recentList) return;

    if (!purchases || purchases.length === 0) {
      this.elements.recentList.innerHTML = '<p class="empty-hint">Geen recente uitgaven</p>';
      return;
    }

    this.elements.recentList.innerHTML = purchases.map(p => {
      const date = new Date(p.timestamp);
      return `
        <div class="recent-item">
          <div class="recent-item-info">
            <span class="recent-item-title">${this.escapeHtml(p.title || p.domain)}</span>
            <span class="recent-item-date">${date.toLocaleDateString('nl-NL')}</span>
          </div>
          <span class="recent-item-amount">€${(p.amount || 0).toFixed(2)}</span>
        </div>
      `;
    }).join('');
  }

  updateMonthDisplay() {
    const months = [
      'januari', 'februari', 'maart', 'april', 'mei', 'juni',
      'juli', 'augustus', 'september', 'oktober', 'november', 'december'
    ];
    const now = new Date();
    if (this.elements.currentMonth) {
      this.elements.currentMonth.textContent = `${months[now.getMonth()]} ${now.getFullYear()}`;
    }
  }

  // ========================================
  // Settings Tab
  // ========================================

  async loadSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getSettings' });
      this.settings = response;
    } catch (error) {
      console.error('Settings error:', error);
      this.settings = {};
    }
  }

  populateSettings() {
    if (!this.settings) return;

    if (this.elements.settingEnabled) {
      this.elements.settingEnabled.checked = this.settings.enabled !== false;
    }
    if (this.elements.settingStrictness) {
      this.elements.settingStrictness.value = this.settings.strictnessLevel || 'medium';
    }
    if (this.elements.settingCooling) {
      this.elements.settingCooling.value = this.settings.coolingOffPeriod || 24;
    }
    if (this.elements.settingBudget) {
      this.elements.settingBudget.value = this.settings.monthlyBudget || '';
    }
    if (this.elements.settingReflection) {
      this.elements.settingReflection.checked = this.settings.showReflectionQuestions !== false;
    }
    if (this.elements.settingPersuasion) {
      this.elements.settingPersuasion.checked = this.settings.showPersuasionWarnings !== false;
    }
    if (this.elements.settingWhitelist) {
      this.elements.settingWhitelist.value = (this.settings.whitelist || []).join('\n');
    }
  }

  async saveSettings() {
    const newSettings = {
      enabled: this.elements.settingEnabled?.checked ?? true,
      strictnessLevel: this.elements.settingStrictness?.value || 'medium',
      coolingOffPeriod: parseInt(this.elements.settingCooling?.value) || 24,
      monthlyBudget: parseFloat(this.elements.settingBudget?.value) || 0,
      showReflectionQuestions: this.elements.settingReflection?.checked ?? true,
      showPersuasionWarnings: this.elements.settingPersuasion?.checked ?? true,
      whitelist: (this.elements.settingWhitelist?.value || '')
        .split('\n')
        .map(s => s.trim())
        .filter(s => s.length > 0)
    };

    try {
      await chrome.runtime.sendMessage({ action: 'saveSettings', settings: newSettings });
      this.settings = newSettings;

      // Show success feedback
      const btn = this.elements.saveSettingsBtn;
      if (btn) {
        const originalText = btn.textContent;
        btn.textContent = '✓ Opgeslagen!';
        btn.classList.add('btn-success');
        setTimeout(() => {
          btn.textContent = originalText;
          btn.classList.remove('btn-success');
        }, 2000);
      }
    } catch (error) {
      console.error('Save settings error:', error);
    }
  }

  // ========================================
  // Utilities
  // ========================================

  animateValue(element, start, end, duration) {
    if (!element) return;

    const range = end - start;
    const startTime = performance.now();

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easeProgress = 1 - (1 - progress) * (1 - progress);
      const current = Math.round(start + range * easeProgress);

      element.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  }

  escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Start de controller wanneer de DOM geladen is
document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});
