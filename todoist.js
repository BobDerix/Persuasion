/**
 * Todoist Integration Module
 * Handles communication with the Todoist API
 */

class TodoistAPI {
  constructor() {
    this.baseUrl = 'https://api.todoist.com/rest/v2';
    this.apiToken = null;
  }

  /**
   * Load API token from Chrome storage
   */
  async loadToken() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(['todoistApiToken'], (result) => {
        this.apiToken = result.todoistApiToken || null;
        resolve(this.apiToken);
      });
    });
  }

  /**
   * Save API token to Chrome storage
   */
  async saveToken(token) {
    return new Promise((resolve) => {
      chrome.storage.sync.set({ todoistApiToken: token }, () => {
        this.apiToken = token;
        resolve();
      });
    });
  }

  /**
   * Check if API token is configured
   */
  async isConfigured() {
    await this.loadToken();
    return !!this.apiToken;
  }

  /**
   * Validate the API token by fetching projects
   */
  async validateToken(token = null) {
    const testToken = token || this.apiToken;
    if (!testToken) return false;

    try {
      const response = await fetch(`${this.baseUrl}/projects`, {
        headers: {
          'Authorization': `Bearer ${testToken}`
        }
      });
      return response.ok;
    } catch (error) {
      console.error('Token validation error:', error);
      return false;
    }
  }

  /**
   * Get all projects from Todoist
   */
  async getProjects() {
    if (!this.apiToken) {
      await this.loadToken();
    }

    if (!this.apiToken) {
      throw new Error('Todoist API token niet geconfigureerd');
    }

    const response = await fetch(`${this.baseUrl}/projects`, {
      headers: {
        'Authorization': `Bearer ${this.apiToken}`
      }
    });

    if (!response.ok) {
      throw new Error('Kon projecten niet ophalen van Todoist');
    }

    return response.json();
  }

  /**
   * Create a task in Todoist
   */
  async createTask(content, options = {}) {
    if (!this.apiToken) {
      await this.loadToken();
    }

    if (!this.apiToken) {
      throw new Error('Todoist API token niet geconfigureerd');
    }

    const taskData = {
      content: content,
      ...options
    };

    const response = await fetch(`${this.baseUrl}/tasks`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(taskData)
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Kon taak niet aanmaken: ${error}`);
    }

    return response.json();
  }

  /**
   * Create a persuasion analysis task
   */
  async createAnalysisTask(pageTitle, pageUrl, report, projectId = null) {
    // Build task content
    const score = report.score;
    const techniqueCount = report.techniqueCount;
    const totalMatches = report.totalMatches;

    const content = `[Persuasion Analyse] ${pageTitle}`;

    // Build description with analysis details
    let description = `**URL:** ${pageUrl}\n\n`;
    description += `**Persuasie Score:** ${score}/100 (${report.scoreLabel.label})\n`;
    description += `**Technieken gevonden:** ${techniqueCount}\n`;
    description += `**Totaal matches:** ${totalMatches}\n\n`;

    if (techniqueCount > 0) {
      description += `**Gedetecteerde technieken:**\n`;
      for (const [key, tech] of Object.entries(report.techniques)) {
        description += `- ${tech.icon} ${tech.name} (${tech.count}x)\n`;
      }
    }

    const options = {
      description: description
    };

    if (projectId) {
      options.project_id = projectId;
    }

    return this.createTask(content, options);
  }
}

// Export for use in other scripts
window.TodoistAPI = TodoistAPI;
