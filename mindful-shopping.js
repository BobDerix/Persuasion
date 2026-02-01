/**
 * Mindful Shopping - Hoofdmodule voor bewust winkelen interventies
 * Combineert shopping detectie, afkoelperiodes, en reflectievragen
 */

class MindfulShopping {
  constructor() {
    this.shoppingDetector = new ShoppingDetector();
    this.settings = null;
    this.isWhitelisted = false;
    this.interventionShown = false;
    this.reflectionModal = null;
    this.persuasionTooltips = [];

    this.defaultSettings = {
      enabled: true,
      coolingOffPeriod: 24, // uren
      strictnessLevel: 'medium', // mild, medium, strict
      monthlyBudget: 0,
      whitelist: [],
      showReflectionQuestions: true,
      showPersuasionWarnings: true,
      blockCheckout: false // alleen bij strict
    };

    this.reflectionQuestions = [
      {
        id: 'already_own',
        question: 'Heb je dit artikel al in bezit?',
        type: 'yesno'
      },
      {
        id: 'budget',
        question: 'Past dit binnen je maandbudget van €{budget}?',
        type: 'yesno',
        dynamic: true
      },
      {
        id: 'why_now',
        question: 'Waarom wil je dit NU kopen?',
        type: 'text',
        placeholder: 'Beschrijf je reden...'
      },
      {
        id: 'necessity',
        question: 'Op schaal 1-10, hoe noodzakelijk is dit?',
        type: 'scale',
        min: 1,
        max: 10
      },
      {
        id: 'wait',
        question: 'Kun je 24 uur wachten met deze beslissing?',
        type: 'yesno'
      }
    ];

    this.init();
  }

  /**
   * Initialiseert de mindful shopping module
   */
  async init() {
    await this.loadSettings();
    this.checkWhitelist();

    if (!this.settings.enabled || this.isWhitelisted) {
      return;
    }

    // Detecteer de pagina
    const shopReport = this.shoppingDetector.generateShoppingReport();

    if (shopReport.isShop) {
      this.setupInterventions(shopReport);
      this.injectStyles();

      // Markeer persuasion technieken als ingeschakeld
      if (this.settings.showPersuasionWarnings) {
        this.highlightPersuasionTechniques();
      }
    }
  }

  /**
   * Laadt gebruikersinstellingen
   */
  async loadSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.get(['mindfulSettings'], (result) => {
        this.settings = { ...this.defaultSettings, ...result.mindfulSettings };
        resolve();
      });
    });
  }

  /**
   * Slaat instellingen op
   */
  async saveSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.set({ mindfulSettings: this.settings }, resolve);
    });
  }

  /**
   * Checkt of huidige domein op whitelist staat
   */
  checkWhitelist() {
    const domain = window.location.hostname.replace('www.', '');
    this.isWhitelisted = this.settings.whitelist.some(w =>
      domain.includes(w.replace('www.', ''))
    );
  }

  /**
   * Zet interventies op voor de huidige pagina
   */
  setupInterventions(shopReport) {
    // Monitor cart buttons
    if (this.shoppingDetector.detectedElements.cartButtons.length > 0) {
      this.interceptCartButtons();
    }

    // Monitor checkout buttons
    if (shopReport.isCheckoutPage || shopReport.isCartPage) {
      this.interceptCheckoutButtons();
    }

    // Observeer DOM voor dynamisch geladen content
    this.setupMutationObserver();
  }

  /**
   * Onderschept winkelwagen knoppen
   */
  interceptCartButtons() {
    const buttons = this.shoppingDetector.detectedElements.cartButtons;

    buttons.forEach(btn => {
      if (btn.dataset.mindfulIntercepted) return;
      btn.dataset.mindfulIntercepted = 'true';

      btn.addEventListener('click', async (e) => {
        if (this.settings.strictnessLevel === 'strict') {
          e.preventDefault();
          e.stopPropagation();
          await this.showAddToCartIntervention(btn);
        } else if (this.settings.strictnessLevel === 'medium') {
          this.showQuickReminder();
        }
      }, true);
    });
  }

  /**
   * Onderschept checkout knoppen
   */
  interceptCheckoutButtons() {
    const buttons = this.shoppingDetector.findCheckoutButtons();

    buttons.forEach(btn => {
      if (btn.dataset.mindfulIntercepted) return;
      btn.dataset.mindfulIntercepted = 'true';

      btn.addEventListener('click', async (e) => {
        if (!this.interventionShown && this.settings.showReflectionQuestions) {
          e.preventDefault();
          e.stopPropagation();
          await this.showReflectionModal(btn);
        }
      }, true);
    });
  }

  /**
   * Toont interventie bij toevoegen aan winkelwagen
   */
  async showAddToCartIntervention(button) {
    const productInfo = this.shoppingDetector.getProductInfo();

    const result = await this.showConfirmDialog({
      title: '⏸️ Even pauzeren',
      message: `Je staat op het punt om "${productInfo.title}" aan je winkelwagen toe te voegen.`,
      details: productInfo.price ? `Prijs: €${productInfo.price.toFixed(2)}` : null,
      confirmText: 'Toch toevoegen',
      cancelText: 'Bedenktijd nemen',
      showWishlist: true
    });

    if (result.action === 'confirm') {
      this.interventionShown = true;
      button.click();
    } else if (result.action === 'wishlist') {
      await this.addToWishlist(productInfo);
      this.showNotification('Item toegevoegd aan je verlanglijstje!', 'success');
    }
  }

  /**
   * Toont reflectievragen modal
   */
  async showReflectionModal(checkoutButton) {
    return new Promise((resolve) => {
      // Verwijder bestaande modal
      if (this.reflectionModal) {
        this.reflectionModal.remove();
      }

      const modal = document.createElement('div');
      modal.className = 'mindful-reflection-modal';
      modal.innerHTML = this.createReflectionModalHTML();
      document.body.appendChild(modal);
      this.reflectionModal = modal;

      // Setup event handlers
      const form = modal.querySelector('.mindful-reflection-form');
      const closeBtn = modal.querySelector('.mindful-modal-close');
      const cancelBtn = modal.querySelector('.mindful-btn-cancel');
      const continueBtn = modal.querySelector('.mindful-btn-continue');
      const wishlistBtn = modal.querySelector('.mindful-btn-wishlist');

      closeBtn.addEventListener('click', () => {
        modal.remove();
        resolve({ action: 'cancel' });
      });

      cancelBtn.addEventListener('click', () => {
        modal.remove();
        resolve({ action: 'cancel' });
      });

      continueBtn.addEventListener('click', async () => {
        const answers = this.collectReflectionAnswers(form);
        await this.saveReflectionData(answers);

        // Check antwoorden en geef feedback
        const analysis = this.analyzeReflectionAnswers(answers);

        if (analysis.shouldProceed || this.settings.strictnessLevel === 'mild') {
          modal.remove();
          this.interventionShown = true;
          checkoutButton.click();
          resolve({ action: 'continue', answers });
        } else {
          this.showAnalysisFeedback(modal, analysis);
        }
      });

      wishlistBtn.addEventListener('click', async () => {
        const productInfo = this.shoppingDetector.getProductInfo();
        await this.addToWishlist(productInfo);
        modal.remove();
        this.showNotification('Item toegevoegd aan verlanglijstje! Je krijgt een herinnering na de afkoelperiode.', 'success');
        resolve({ action: 'wishlist' });
      });

      // Scale slider update
      const slider = modal.querySelector('.mindful-scale-slider');
      const sliderValue = modal.querySelector('.mindful-scale-value');
      if (slider && sliderValue) {
        slider.addEventListener('input', () => {
          sliderValue.textContent = slider.value;
        });
      }
    });
  }

  /**
   * Creëert HTML voor reflectie modal
   */
  createReflectionModalHTML() {
    const budgetText = this.settings.monthlyBudget > 0
      ? `€${this.settings.monthlyBudget}`
      : '(niet ingesteld)';

    return `
      <div class="mindful-modal-overlay">
        <div class="mindful-modal-content">
          <button class="mindful-modal-close">&times;</button>

          <div class="mindful-modal-header">
            <span class="mindful-modal-icon">🤔</span>
            <h2>Even nadenken...</h2>
            <p>Beantwoord deze vragen voordat je verdergaat:</p>
          </div>

          <form class="mindful-reflection-form">
            <div class="mindful-question">
              <label>Heb je dit artikel al in bezit?</label>
              <div class="mindful-yesno">
                <button type="button" class="mindful-yesno-btn" data-question="already_own" data-value="yes">Ja</button>
                <button type="button" class="mindful-yesno-btn" data-question="already_own" data-value="no">Nee</button>
              </div>
            </div>

            <div class="mindful-question">
              <label>Past dit binnen je maandbudget van ${budgetText}?</label>
              <div class="mindful-yesno">
                <button type="button" class="mindful-yesno-btn" data-question="budget" data-value="yes">Ja</button>
                <button type="button" class="mindful-yesno-btn" data-question="budget" data-value="no">Nee</button>
                <button type="button" class="mindful-yesno-btn" data-question="budget" data-value="unsure">Weet niet</button>
              </div>
            </div>

            <div class="mindful-question">
              <label>Waarom wil je dit NU kopen?</label>
              <textarea class="mindful-textarea" data-question="why_now" placeholder="Beschrijf je reden..." rows="2"></textarea>
            </div>

            <div class="mindful-question">
              <label>Op schaal 1-10, hoe noodzakelijk is dit?</label>
              <div class="mindful-scale">
                <input type="range" class="mindful-scale-slider" data-question="necessity" min="1" max="10" value="5">
                <span class="mindful-scale-value">5</span>
                <div class="mindful-scale-labels">
                  <span>Niet nodig</span>
                  <span>Essentieel</span>
                </div>
              </div>
            </div>

            <div class="mindful-question">
              <label>Kun je 24 uur wachten met deze beslissing?</label>
              <div class="mindful-yesno">
                <button type="button" class="mindful-yesno-btn" data-question="wait" data-value="yes">Ja</button>
                <button type="button" class="mindful-yesno-btn" data-question="wait" data-value="no">Nee</button>
              </div>
            </div>
          </form>

          <div class="mindful-modal-actions">
            <button class="mindful-btn mindful-btn-wishlist">
              <span>💝</span> Bewaar voor later
            </button>
            <div class="mindful-btn-group">
              <button class="mindful-btn mindful-btn-cancel">Annuleren</button>
              <button class="mindful-btn mindful-btn-continue">Doorgaan met bestellen</button>
            </div>
          </div>

          <div class="mindful-analysis-feedback hidden"></div>
        </div>
      </div>
    `;
  }

  /**
   * Verzamelt antwoorden van reflectievragen
   */
  collectReflectionAnswers(form) {
    const answers = {};

    // Yes/No buttons
    form.querySelectorAll('.mindful-yesno-btn.selected').forEach(btn => {
      answers[btn.dataset.question] = btn.dataset.value;
    });

    // Textarea
    form.querySelectorAll('.mindful-textarea').forEach(textarea => {
      answers[textarea.dataset.question] = textarea.value;
    });

    // Scale
    form.querySelectorAll('.mindful-scale-slider').forEach(slider => {
      answers[slider.dataset.question] = parseInt(slider.value);
    });

    return answers;
  }

  /**
   * Analyseert reflectie antwoorden
   */
  analyzeReflectionAnswers(answers) {
    const concerns = [];
    let score = 0;

    if (answers.already_own === 'yes') {
      concerns.push('Je hebt dit artikel al in bezit.');
      score -= 20;
    }

    if (answers.budget === 'no') {
      concerns.push('Dit past niet binnen je budget.');
      score -= 30;
    }

    if (answers.necessity && answers.necessity <= 3) {
      concerns.push(`Je gaf aan dat dit maar ${answers.necessity}/10 noodzakelijk is.`);
      score -= 20;
    }

    if (answers.wait === 'yes') {
      concerns.push('Je gaf aan dat je kunt wachten.');
      score -= 15;
    }

    const shouldProceed = concerns.length === 0 ||
      (this.settings.strictnessLevel === 'mild' && concerns.length <= 2);

    return {
      score,
      concerns,
      shouldProceed,
      recommendation: concerns.length > 0
        ? 'We raden aan om dit item op je verlanglijstje te zetten.'
        : 'Je hebt goed nagedacht over deze aankoop.'
    };
  }

  /**
   * Toont analyse feedback in de modal
   */
  showAnalysisFeedback(modal, analysis) {
    const feedbackDiv = modal.querySelector('.mindful-analysis-feedback');
    feedbackDiv.classList.remove('hidden');
    feedbackDiv.innerHTML = `
      <div class="mindful-feedback-content">
        <h3>⚠️ Aandachtspunten</h3>
        <ul>
          ${analysis.concerns.map(c => `<li>${c}</li>`).join('')}
        </ul>
        <p>${analysis.recommendation}</p>
        <div class="mindful-feedback-actions">
          <button class="mindful-btn mindful-btn-wishlist-feedback">
            💝 Bewaar voor later
          </button>
          <button class="mindful-btn mindful-btn-force-continue">
            Ik wil toch doorgaan
          </button>
        </div>
      </div>
    `;

    const wishlistBtn = feedbackDiv.querySelector('.mindful-btn-wishlist-feedback');
    const forceBtn = feedbackDiv.querySelector('.mindful-btn-force-continue');

    wishlistBtn.addEventListener('click', async () => {
      const productInfo = this.shoppingDetector.getProductInfo();
      await this.addToWishlist(productInfo);
      modal.remove();
      this.showNotification('Item toegevoegd aan verlanglijstje!', 'success');
    });

    forceBtn.addEventListener('click', () => {
      modal.remove();
      this.interventionShown = true;
      // Re-trigger checkout
      const checkoutBtns = this.shoppingDetector.findCheckoutButtons();
      if (checkoutBtns.length > 0) {
        checkoutBtns[0].click();
      }
    });
  }

  /**
   * Slaat reflectie data op voor statistieken
   */
  async saveReflectionData(answers) {
    const data = {
      timestamp: new Date().toISOString(),
      url: window.location.href,
      domain: window.location.hostname,
      productInfo: this.shoppingDetector.getProductInfo(),
      answers
    };

    return new Promise((resolve) => {
      chrome.storage.local.get(['reflectionHistory'], (result) => {
        const history = result.reflectionHistory || [];
        history.push(data);
        // Bewaar laatste 100 entries
        const trimmed = history.slice(-100);
        chrome.storage.local.set({ reflectionHistory: trimmed }, resolve);
      });
    });
  }

  /**
   * Voegt item toe aan verlanglijstje met afkoelperiode
   */
  async addToWishlist(productInfo) {
    const item = {
      ...productInfo,
      addedAt: new Date().toISOString(),
      coolingOffHours: this.settings.coolingOffPeriod,
      availableAt: new Date(Date.now() + this.settings.coolingOffPeriod * 60 * 60 * 1000).toISOString(),
      notified: false
    };

    return new Promise((resolve) => {
      chrome.storage.local.get(['wishlist'], (result) => {
        const wishlist = result.wishlist || [];

        // Check voor duplicaten
        const exists = wishlist.some(w =>
          w.url === item.url || (w.title === item.title && w.domain === item.domain)
        );

        if (!exists) {
          wishlist.push(item);
          chrome.storage.local.set({ wishlist }, () => {
            // Stuur bericht naar background voor timer
            chrome.runtime.sendMessage({
              action: 'scheduleWishlistReminder',
              item
            });
            resolve(true);
          });
        } else {
          resolve(false);
        }
      });
    });
  }

  /**
   * Toont een snelle herinnering (mild niveau)
   */
  showQuickReminder() {
    const reminder = document.createElement('div');
    reminder.className = 'mindful-quick-reminder';
    reminder.innerHTML = `
      <span class="mindful-reminder-icon">💭</span>
      <span class="mindful-reminder-text">Heb je dit echt nodig?</span>
    `;
    document.body.appendChild(reminder);

    setTimeout(() => {
      reminder.classList.add('mindful-reminder-fade');
      setTimeout(() => reminder.remove(), 500);
    }, 3000);
  }

  /**
   * Toont bevestigingsdialoog
   */
  showConfirmDialog(options) {
    return new Promise((resolve) => {
      const dialog = document.createElement('div');
      dialog.className = 'mindful-confirm-dialog';
      dialog.innerHTML = `
        <div class="mindful-dialog-overlay">
          <div class="mindful-dialog-content">
            <h3>${options.title}</h3>
            <p>${options.message}</p>
            ${options.details ? `<p class="mindful-dialog-details">${options.details}</p>` : ''}
            <div class="mindful-dialog-actions">
              ${options.showWishlist ? `
                <button class="mindful-btn mindful-btn-wishlist">💝 Verlanglijstje</button>
              ` : ''}
              <button class="mindful-btn mindful-btn-cancel">${options.cancelText}</button>
              <button class="mindful-btn mindful-btn-confirm">${options.confirmText}</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(dialog);

      dialog.querySelector('.mindful-btn-confirm').addEventListener('click', () => {
        dialog.remove();
        resolve({ action: 'confirm' });
      });

      dialog.querySelector('.mindful-btn-cancel').addEventListener('click', () => {
        dialog.remove();
        resolve({ action: 'cancel' });
      });

      const wishlistBtn = dialog.querySelector('.mindful-btn-wishlist');
      if (wishlistBtn) {
        wishlistBtn.addEventListener('click', () => {
          dialog.remove();
          resolve({ action: 'wishlist' });
        });
      }
    });
  }

  /**
   * Toont notificatie toast
   */
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `mindful-notification mindful-notification-${type}`;
    notification.innerHTML = `
      <span class="mindful-notification-icon">${type === 'success' ? '✓' : type === 'warning' ? '⚠️' : 'ℹ️'}</span>
      <span class="mindful-notification-message">${message}</span>
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.classList.add('mindful-notification-fade');
      setTimeout(() => notification.remove(), 500);
    }, 4000);
  }

  /**
   * Highlight persuasion technieken met tooltips
   */
  highlightPersuasionTechniques() {
    if (!window.PERSUASION_TECHNIQUES) return;

    const pageText = document.body?.innerText || '';

    for (const [key, technique] of Object.entries(window.PERSUASION_TECHNIQUES)) {
      for (const pattern of technique.patterns) {
        pattern.lastIndex = 0;

        let match;
        while ((match = pattern.exec(pageText)) !== null) {
          this.addPersuasionTooltip(match[0], technique);

          if (match.index === pattern.lastIndex) {
            pattern.lastIndex++;
          }

          // Beperk aantal tooltips per techniek
          if (this.persuasionTooltips.length > 50) break;
        }
      }
    }
  }

  /**
   * Voegt tooltip toe aan persuasion element
   */
  addPersuasionTooltip(matchText, technique) {
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );

    while (walker.nextNode()) {
      const node = walker.currentNode;

      if (node.textContent.includes(matchText) && node.parentNode) {
        // Check of al gemarkeerd
        if (node.parentNode.classList?.contains('mindful-persuasion-marked')) continue;

        // Markeer het element
        const parent = node.parentNode;
        if (parent.tagName !== 'SCRIPT' && parent.tagName !== 'STYLE') {
          parent.classList.add('mindful-persuasion-marked');
          parent.style.outline = `2px dashed ${technique.color}`;
          parent.style.outlineOffset = '2px';
          parent.style.position = 'relative';

          // Voeg tooltip toe
          const tooltip = document.createElement('div');
          tooltip.className = 'mindful-persuasion-tooltip';
          tooltip.innerHTML = `
            <span class="mindful-tooltip-icon">⚠️</span>
            <span class="mindful-tooltip-text">
              <strong>Beïnvloedingstechniek: ${technique.name}</strong><br>
              ${technique.description}
            </span>
          `;
          parent.appendChild(tooltip);

          this.persuasionTooltips.push(tooltip);
        }
        break;
      }
    }
  }

  /**
   * Observeert DOM voor dynamische content
   */
  setupMutationObserver() {
    const observer = new MutationObserver((mutations) => {
      let shouldRecheck = false;

      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length > 0) {
          shouldRecheck = true;
        }
      });

      if (shouldRecheck) {
        // Herdetecteer knoppen na DOM wijzigingen
        setTimeout(() => {
          this.interceptCartButtons();
          this.interceptCheckoutButtons();
        }, 500);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  /**
   * Injecteert CSS styles
   */
  injectStyles() {
    if (document.getElementById('mindful-shopping-styles')) return;

    const styles = document.createElement('style');
    styles.id = 'mindful-shopping-styles';
    styles.textContent = `
      /* Modal Overlay */
      .mindful-reflection-modal,
      .mindful-confirm-dialog {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }

      .mindful-modal-overlay,
      .mindful-dialog-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.6);
        display: flex;
        align-items: center;
        justify-content: center;
        animation: mindfulFadeIn 0.3s ease;
      }

      @keyframes mindfulFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      .mindful-modal-content,
      .mindful-dialog-content {
        background: white;
        border-radius: 16px;
        max-width: 480px;
        width: 90%;
        max-height: 90vh;
        overflow-y: auto;
        padding: 24px;
        position: relative;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        animation: mindfulSlideIn 0.3s ease;
      }

      @keyframes mindfulSlideIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }

      .mindful-modal-close {
        position: absolute;
        top: 12px;
        right: 16px;
        background: none;
        border: none;
        font-size: 28px;
        color: #888;
        cursor: pointer;
        line-height: 1;
      }

      .mindful-modal-close:hover {
        color: #333;
      }

      .mindful-modal-header {
        text-align: center;
        margin-bottom: 20px;
      }

      .mindful-modal-icon {
        font-size: 48px;
        display: block;
        margin-bottom: 8px;
      }

      .mindful-modal-header h2 {
        margin: 0 0 8px 0;
        font-size: 22px;
        color: #333;
      }

      .mindful-modal-header p {
        margin: 0;
        color: #666;
        font-size: 14px;
      }

      /* Questions */
      .mindful-question {
        margin-bottom: 20px;
      }

      .mindful-question label {
        display: block;
        font-weight: 600;
        color: #333;
        margin-bottom: 10px;
        font-size: 14px;
      }

      .mindful-yesno {
        display: flex;
        gap: 8px;
      }

      .mindful-yesno-btn {
        flex: 1;
        padding: 10px 16px;
        border: 2px solid #e0e0e0;
        border-radius: 8px;
        background: white;
        font-size: 14px;
        cursor: pointer;
        transition: all 0.2s;
      }

      .mindful-yesno-btn:hover {
        border-color: #667eea;
        background: #f8f9ff;
      }

      .mindful-yesno-btn.selected {
        border-color: #667eea;
        background: #667eea;
        color: white;
      }

      .mindful-textarea {
        width: 100%;
        padding: 12px;
        border: 2px solid #e0e0e0;
        border-radius: 8px;
        font-size: 14px;
        font-family: inherit;
        resize: vertical;
        min-height: 60px;
      }

      .mindful-textarea:focus {
        outline: none;
        border-color: #667eea;
      }

      .mindful-scale {
        text-align: center;
      }

      .mindful-scale-slider {
        width: 100%;
        height: 8px;
        -webkit-appearance: none;
        appearance: none;
        background: linear-gradient(to right, #4ade80, #fbbf24, #ef4444);
        border-radius: 4px;
        outline: none;
      }

      .mindful-scale-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 24px;
        height: 24px;
        background: white;
        border: 3px solid #667eea;
        border-radius: 50%;
        cursor: pointer;
        box-shadow: 0 2px 6px rgba(0,0,0,0.2);
      }

      .mindful-scale-value {
        display: inline-block;
        font-size: 24px;
        font-weight: bold;
        color: #667eea;
        margin: 8px 0;
      }

      .mindful-scale-labels {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: #888;
      }

      /* Buttons */
      .mindful-modal-actions {
        margin-top: 24px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .mindful-btn-group {
        display: flex;
        gap: 8px;
      }

      .mindful-btn {
        padding: 12px 20px;
        border: none;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }

      .mindful-btn-wishlist,
      .mindful-btn-wishlist-feedback {
        background: linear-gradient(135deg, #ec4899 0%, #db2777 100%);
        color: white;
        width: 100%;
      }

      .mindful-btn-wishlist:hover,
      .mindful-btn-wishlist-feedback:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(236, 72, 153, 0.4);
      }

      .mindful-btn-cancel {
        background: #f3f4f6;
        color: #666;
        flex: 1;
      }

      .mindful-btn-cancel:hover {
        background: #e5e7eb;
      }

      .mindful-btn-continue,
      .mindful-btn-confirm {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        flex: 1;
      }

      .mindful-btn-continue:hover,
      .mindful-btn-confirm:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
      }

      .mindful-btn-force-continue {
        background: #f3f4f6;
        color: #666;
        margin-top: 8px;
      }

      /* Analysis Feedback */
      .mindful-analysis-feedback {
        margin-top: 20px;
        padding: 16px;
        background: #fef3c7;
        border-radius: 12px;
        border: 2px solid #f59e0b;
      }

      .mindful-feedback-content h3 {
        margin: 0 0 12px 0;
        color: #92400e;
        font-size: 16px;
      }

      .mindful-feedback-content ul {
        margin: 0 0 12px 0;
        padding-left: 20px;
        color: #92400e;
      }

      .mindful-feedback-content p {
        margin: 0 0 16px 0;
        color: #92400e;
        font-weight: 500;
      }

      .mindful-feedback-actions {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      /* Quick Reminder */
      .mindful-quick-reminder {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        display: flex;
        align-items: center;
        gap: 12px;
        z-index: 999998;
        animation: mindfulSlideIn 0.3s ease;
      }

      .mindful-quick-reminder.mindful-reminder-fade {
        animation: mindfulFadeOut 0.5s ease forwards;
      }

      @keyframes mindfulFadeOut {
        to { opacity: 0; transform: translateY(20px); }
      }

      .mindful-reminder-icon {
        font-size: 24px;
      }

      .mindful-reminder-text {
        font-weight: 500;
      }

      /* Notification Toast */
      .mindful-notification {
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        display: flex;
        align-items: center;
        gap: 12px;
        z-index: 999999;
        animation: mindfulSlideIn 0.3s ease;
      }

      .mindful-notification-success {
        background: #10b981;
        color: white;
      }

      .mindful-notification-warning {
        background: #f59e0b;
        color: white;
      }

      .mindful-notification-info {
        background: #3b82f6;
        color: white;
      }

      .mindful-notification.mindful-notification-fade {
        animation: mindfulFadeOut 0.5s ease forwards;
      }

      .mindful-notification-icon {
        font-size: 20px;
      }

      .mindful-notification-message {
        font-weight: 500;
      }

      /* Persuasion Tooltips */
      .mindful-persuasion-marked {
        position: relative;
      }

      .mindful-persuasion-tooltip {
        position: absolute;
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        background: #1f2937;
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        font-size: 12px;
        max-width: 280px;
        z-index: 999990;
        display: none;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        pointer-events: none;
      }

      .mindful-persuasion-tooltip::after {
        content: '';
        position: absolute;
        top: 100%;
        left: 50%;
        transform: translateX(-50%);
        border: 6px solid transparent;
        border-top-color: #1f2937;
      }

      .mindful-persuasion-marked:hover .mindful-persuasion-tooltip {
        display: flex;
        gap: 8px;
        align-items: flex-start;
      }

      .mindful-tooltip-icon {
        font-size: 16px;
        flex-shrink: 0;
      }

      .mindful-tooltip-text strong {
        display: block;
        margin-bottom: 4px;
      }

      /* Dialog */
      .mindful-dialog-content {
        max-width: 400px;
        text-align: center;
      }

      .mindful-dialog-content h3 {
        margin: 0 0 12px 0;
        font-size: 20px;
        color: #333;
      }

      .mindful-dialog-content p {
        margin: 0 0 8px 0;
        color: #666;
      }

      .mindful-dialog-details {
        font-weight: 600;
        color: #333 !important;
      }

      .mindful-dialog-actions {
        margin-top: 20px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      /* Hidden utility */
      .hidden {
        display: none !important;
      }
    `;
    document.head.appendChild(styles);

    // Voeg click handler toe voor yes/no buttons
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('mindful-yesno-btn')) {
        const container = e.target.closest('.mindful-yesno');
        container.querySelectorAll('.mindful-yesno-btn').forEach(btn => {
          btn.classList.remove('selected');
        });
        e.target.classList.add('selected');
      }
    });
  }
}

// Initialiseer wanneer DOM klaar is
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new MindfulShopping());
} else {
  new MindfulShopping();
}

// Exporteer voor gebruik in andere scripts
window.MindfulShopping = MindfulShopping;
