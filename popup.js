/**
 * Popup Script - Toont de resultaten van de analyse
 */

class PopupController {
  constructor() {
    this.report = null;
    this.currentTechnique = null;
    this.currentTab = null;
    this.todoist = new TodoistAPI();

    this.elements = {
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
      modal: document.getElementById('detailModal'),
      modalClose: document.getElementById('modalClose'),
      modalIcon: document.getElementById('modalIcon'),
      modalTitle: document.getElementById('modalTitle'),
      modalDescription: document.getElementById('modalDescription'),
      modalMatches: document.getElementById('modalMatches'),
      highlightBtn: document.getElementById('highlightBtn'),
      saveToTodoist: document.getElementById('saveToTodoist'),
      openSettings: document.getElementById('openSettings')
    };

    this.bindEvents();
    this.analyze();
    this.checkTodoistConfig();
  }

  bindEvents() {
    this.elements.retryBtn?.addEventListener('click', () => this.analyze());
    this.elements.modalClose?.addEventListener('click', () => this.closeModal());
    this.elements.highlightBtn?.addEventListener('click', () => this.toggleHighlight());
    this.elements.modal?.addEventListener('click', (e) => {
      if (e.target === this.elements.modal) this.closeModal();
    });
    this.elements.saveToTodoist?.addEventListener('click', () => this.saveToTodoist());
    this.elements.openSettings?.addEventListener('click', () => this.openSettings());
  }

  async checkTodoistConfig() {
    const isConfigured = await this.todoist.isConfigured();
    if (this.elements.saveToTodoist) {
      if (isConfigured) {
        this.elements.saveToTodoist.classList.remove('not-configured');
        this.elements.saveToTodoist.querySelector('.todoist-text').textContent = 'Opslaan naar Todoist';
      } else {
        this.elements.saveToTodoist.classList.add('not-configured');
        this.elements.saveToTodoist.querySelector('.todoist-text').textContent = 'Todoist instellen';
      }
    }
  }

  openSettings() {
    chrome.runtime.openOptionsPage();
  }

  async saveToTodoist() {
    const isConfigured = await this.todoist.isConfigured();

    if (!isConfigured) {
      this.openSettings();
      return;
    }

    if (!this.report || !this.currentTab) {
      return;
    }

    const btn = this.elements.saveToTodoist;
    const originalText = btn.querySelector('.todoist-text').textContent;
    btn.disabled = true;
    btn.querySelector('.todoist-text').textContent = 'Opslaan...';

    try {
      // Get default project from settings
      const result = await chrome.storage.sync.get(['todoistDefaultProject']);
      const projectId = result.todoistDefaultProject || null;

      await this.todoist.createAnalysisTask(
        this.currentTab.title,
        this.currentTab.url,
        this.report,
        projectId
      );

      btn.classList.add('success');
      btn.querySelector('.todoist-text').textContent = 'Opgeslagen!';

      setTimeout(() => {
        btn.classList.remove('success');
        btn.querySelector('.todoist-text').textContent = originalText;
        btn.disabled = false;
      }, 2000);
    } catch (error) {
      console.error('Todoist save error:', error);
      btn.classList.add('error');
      btn.querySelector('.todoist-text').textContent = 'Fout bij opslaan';

      setTimeout(() => {
        btn.classList.remove('error');
        btn.querySelector('.todoist-text').textContent = originalText;
        btn.disabled = false;
      }, 3000);
    }
  }

  async analyze() {
    this.showLoading();

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      if (!tab) {
        throw new Error('Kan de huidige tab niet vinden.');
      }

      this.currentTab = tab;

      // Check of we op een chrome:// of andere restricted pagina zijn
      if (tab.url?.startsWith('chrome://') ||
          tab.url?.startsWith('chrome-extension://') ||
          tab.url?.startsWith('about:')) {
        throw new Error('Deze extensie werkt niet op browser-interne pagina\'s.');
      }

      // Stuur bericht naar content script
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'analyze' });

      if (response) {
        this.report = response;
        this.showResults();
      } else {
        throw new Error('Geen respons van de pagina ontvangen.');
      }
    } catch (error) {
      console.error('Analyse error:', error);

      // Probeer content script te injecteren als het nog niet geladen is
      if (error.message?.includes('Could not establish connection') ||
          error.message?.includes('Receiving end does not exist')) {
        try {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['persuasion-patterns.js', 'content.js']
          });

          // Probeer opnieuw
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

    // Animeer score
    this.animateValue(this.elements.scoreValue, 0, score, 1000);

    // Update label en kleur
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

    // Sorteer op aantal matches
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

    // Bind click events
    this.elements.techniquesList.querySelectorAll('.technique-card').forEach(card => {
      card.addEventListener('click', () => {
        const key = card.dataset.technique;
        this.openModal(key);
      });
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

    // Verwijder highlights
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

  animateValue(element, start, end, duration) {
    if (!element) return;

    const range = end - start;
    const startTime = performance.now();

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out quad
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
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Start de controller wanneer de DOM geladen is
document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});
