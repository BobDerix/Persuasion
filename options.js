/**
 * Options Page Script - Handles settings configuration
 */

class OptionsController {
  constructor() {
    this.todoist = new TodoistAPI();
    this.elements = {
      apiToken: document.getElementById('apiToken'),
      toggleVisibility: document.getElementById('toggleVisibility'),
      visibilityIcon: document.getElementById('visibilityIcon'),
      defaultProject: document.getElementById('defaultProject'),
      testConnection: document.getElementById('testConnection'),
      saveSettings: document.getElementById('saveSettings'),
      statusMessage: document.getElementById('statusMessage')
    };

    this.tokenVisible = false;
    this.bindEvents();
    this.loadSettings();
  }

  bindEvents() {
    this.elements.apiToken?.addEventListener('input', () => this.onTokenInput());
    this.elements.toggleVisibility?.addEventListener('click', () => this.toggleTokenVisibility());
    this.elements.testConnection?.addEventListener('click', () => this.testConnection());
    this.elements.saveSettings?.addEventListener('click', () => this.saveSettings());
  }

  async loadSettings() {
    // Load stored settings
    const result = await chrome.storage.sync.get(['todoistApiToken', 'todoistDefaultProject']);

    if (result.todoistApiToken) {
      this.elements.apiToken.value = result.todoistApiToken;
      this.enableButtons();
      await this.loadProjects();

      if (result.todoistDefaultProject) {
        this.elements.defaultProject.value = result.todoistDefaultProject;
      }
    }
  }

  onTokenInput() {
    const hasToken = this.elements.apiToken.value.trim().length > 0;
    this.enableButtons(hasToken);

    if (!hasToken) {
      this.elements.defaultProject.disabled = true;
      this.elements.defaultProject.innerHTML = '<option value="">-- Selecteer een project --</option>';
    }
  }

  enableButtons(enabled = true) {
    this.elements.testConnection.disabled = !enabled;
    this.elements.saveSettings.disabled = !enabled;
  }

  toggleTokenVisibility() {
    this.tokenVisible = !this.tokenVisible;
    this.elements.apiToken.type = this.tokenVisible ? 'text' : 'password';
    this.elements.visibilityIcon.textContent = this.tokenVisible ? '🙈' : '👁';
  }

  async testConnection() {
    const token = this.elements.apiToken.value.trim();
    if (!token) {
      this.showStatus('Voer eerst een API token in.', 'error');
      return;
    }

    this.showStatus('Verbinding testen...', 'info');
    this.elements.testConnection.disabled = true;

    try {
      const isValid = await this.todoist.validateToken(token);

      if (isValid) {
        this.showStatus('Verbinding succesvol! Token is geldig.', 'success');
        await this.loadProjects(token);
      } else {
        this.showStatus('Ongeldige API token. Controleer je token en probeer opnieuw.', 'error');
      }
    } catch (error) {
      this.showStatus(`Fout bij verbinden: ${error.message}`, 'error');
    } finally {
      this.elements.testConnection.disabled = false;
    }
  }

  async loadProjects(token = null) {
    const apiToken = token || this.elements.apiToken.value.trim();
    if (!apiToken) return;

    try {
      // Temporarily set token for API call
      if (token) {
        this.todoist.apiToken = token;
      }

      const projects = await this.todoist.getProjects();

      this.elements.defaultProject.innerHTML = '<option value="">-- Geen standaard project --</option>';
      projects.forEach(project => {
        const option = document.createElement('option');
        option.value = project.id;
        option.textContent = project.name;
        this.elements.defaultProject.appendChild(option);
      });

      this.elements.defaultProject.disabled = false;
    } catch (error) {
      console.error('Error loading projects:', error);
      this.elements.defaultProject.disabled = true;
    }
  }

  async saveSettings() {
    const token = this.elements.apiToken.value.trim();
    const defaultProject = this.elements.defaultProject.value;

    if (!token) {
      this.showStatus('Voer eerst een API token in.', 'error');
      return;
    }

    this.showStatus('Instellingen opslaan...', 'info');
    this.elements.saveSettings.disabled = true;

    try {
      // Validate token first
      const isValid = await this.todoist.validateToken(token);

      if (!isValid) {
        this.showStatus('Ongeldige API token. Controleer je token en probeer opnieuw.', 'error');
        this.elements.saveSettings.disabled = false;
        return;
      }

      // Save to storage
      await chrome.storage.sync.set({
        todoistApiToken: token,
        todoistDefaultProject: defaultProject || null
      });

      this.showStatus('Instellingen opgeslagen!', 'success');

      // Load projects if not already loaded
      await this.loadProjects(token);
    } catch (error) {
      this.showStatus(`Fout bij opslaan: ${error.message}`, 'error');
    } finally {
      this.elements.saveSettings.disabled = false;
    }
  }

  showStatus(message, type = 'info') {
    const el = this.elements.statusMessage;
    if (!el) return;

    el.textContent = message;
    el.className = `status-message ${type}`;
    el.classList.remove('hidden');

    // Auto-hide after 5 seconds for success messages
    if (type === 'success') {
      setTimeout(() => {
        el.classList.add('hidden');
      }, 5000);
    }
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new OptionsController();
});
