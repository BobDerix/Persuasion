/**
 * Content Script - Analyseert de huidige pagina op overtuigingstechnieken
 */

class PersuasionDetector {
  constructor() {
    this.results = {};
    this.matches = {};
    this.pageText = '';
    this.pageHtml = '';
  }

  /**
   * Haalt alle tekst van de pagina op
   */
  getPageContent() {
    // Haal zichtbare tekst op
    this.pageText = document.body?.innerText || '';
    this.pageHtml = document.body?.innerHTML || '';

    // Voeg ook alt-teksten en titles toe
    const images = document.querySelectorAll('img[alt]');
    images.forEach(img => {
      this.pageText += ' ' + img.alt;
    });

    // Voeg button teksten toe
    const buttons = document.querySelectorAll('button, .btn, [role="button"], input[type="submit"], input[type="button"]');
    buttons.forEach(btn => {
      this.pageText += ' ' + (btn.innerText || btn.value || '');
    });

    // Voeg placeholder teksten toe
    const inputs = document.querySelectorAll('input[placeholder], textarea[placeholder]');
    inputs.forEach(input => {
      this.pageText += ' ' + input.placeholder;
    });
  }

  /**
   * Detecteert overtuigingstechnieken in de pagina
   */
  detectTechniques() {
    this.getPageContent();
    this.results = {};
    this.matches = {};

    if (!window.PERSUASION_TECHNIQUES) {
      console.error('Persuasion patterns not loaded');
      return this.results;
    }

    for (const [key, technique] of Object.entries(window.PERSUASION_TECHNIQUES)) {
      const foundMatches = [];

      for (const pattern of technique.patterns) {
        // Reset lastIndex voor globale regex
        pattern.lastIndex = 0;

        let match;
        while ((match = pattern.exec(this.pageText)) !== null) {
          const matchText = match[0].trim();
          // Voorkom duplicaten
          if (!foundMatches.some(m => m.text.toLowerCase() === matchText.toLowerCase())) {
            foundMatches.push({
              text: matchText,
              context: this.getContext(match.index, this.pageText)
            });
          }
          // Voorkom oneindige loops
          if (match.index === pattern.lastIndex) {
            pattern.lastIndex++;
          }
        }
      }

      if (foundMatches.length > 0) {
        this.results[key] = {
          name: technique.name,
          nameEn: technique.nameEn,
          description: technique.description,
          icon: technique.icon,
          color: technique.color,
          count: foundMatches.length,
          matches: foundMatches.slice(0, 10) // Beperk tot 10 voorbeelden
        };
        this.matches[key] = foundMatches;
      }
    }

    return this.results;
  }

  /**
   * Haalt context rond een match op
   */
  getContext(index, text) {
    const contextLength = 50;
    const start = Math.max(0, index - contextLength);
    const end = Math.min(text.length, index + contextLength);

    let context = text.substring(start, end).trim();

    // Voeg ellipsis toe als nodig
    if (start > 0) context = '...' + context;
    if (end < text.length) context = context + '...';

    return context;
  }

  /**
   * Berekent een overtuigingsscore voor de pagina
   */
  calculateScore() {
    const techniqueCount = Object.keys(this.results).length;
    const totalMatches = Object.values(this.results).reduce((sum, t) => sum + t.count, 0);

    // Score van 0-100 gebaseerd op aantal technieken en matches
    let score = 0;

    // Punten voor unieke technieken (max 50 punten)
    score += Math.min(techniqueCount * 7, 50);

    // Punten voor totaal aantal matches (max 50 punten)
    score += Math.min(totalMatches * 2, 50);

    return Math.min(score, 100);
  }

  /**
   * Geeft een label voor de score
   */
  getScoreLabel(score) {
    if (score <= 20) return { label: 'Minimaal', labelEn: 'Minimal', class: 'low' };
    if (score <= 40) return { label: 'Laag', labelEn: 'Low', class: 'low' };
    if (score <= 60) return { label: 'Gemiddeld', labelEn: 'Moderate', class: 'medium' };
    if (score <= 80) return { label: 'Hoog', labelEn: 'High', class: 'high' };
    return { label: 'Zeer Hoog', labelEn: 'Very High', class: 'very-high' };
  }

  /**
   * Genereert een volledig rapport
   */
  generateReport() {
    this.detectTechniques();
    const score = this.calculateScore();
    const scoreLabel = this.getScoreLabel(score);

    return {
      url: window.location.href,
      title: document.title,
      timestamp: new Date().toISOString(),
      score: score,
      scoreLabel: scoreLabel,
      techniqueCount: Object.keys(this.results).length,
      totalMatches: Object.values(this.results).reduce((sum, t) => sum + t.count, 0),
      techniques: this.results
    };
  }

  /**
   * Markeert gevonden technieken op de pagina
   */
  highlightMatches(techniqueKey) {
    // Verwijder bestaande highlights
    this.removeHighlights();

    if (!this.matches[techniqueKey]) return;

    const technique = window.PERSUASION_TECHNIQUES[techniqueKey];
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );

    const nodesToHighlight = [];
    const patterns = technique.patterns;

    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.textContent;

      for (const pattern of patterns) {
        pattern.lastIndex = 0;
        if (pattern.test(text)) {
          nodesToHighlight.push({ node, pattern });
          break;
        }
      }
    }

    // Highlight gevonden nodes
    nodesToHighlight.forEach(({ node, pattern }) => {
      pattern.lastIndex = 0;
      const text = node.textContent;
      const match = pattern.exec(text);

      if (match && node.parentNode) {
        const span = document.createElement('span');
        span.className = 'persuasion-highlight';
        span.style.cssText = `
          background-color: ${technique.color}33;
          border: 2px solid ${technique.color};
          border-radius: 3px;
          padding: 2px 4px;
          position: relative;
        `;

        const before = document.createTextNode(text.substring(0, match.index));
        const highlighted = document.createElement('span');
        highlighted.textContent = match[0];
        highlighted.style.cssText = `
          background-color: ${technique.color}66;
          font-weight: bold;
        `;
        const after = document.createTextNode(text.substring(match.index + match[0].length));

        span.appendChild(highlighted);

        const fragment = document.createDocumentFragment();
        fragment.appendChild(before);
        fragment.appendChild(span);
        fragment.appendChild(after);

        node.parentNode.replaceChild(fragment, node);
      }
    });
  }

  /**
   * Verwijdert alle highlights
   */
  removeHighlights() {
    const highlights = document.querySelectorAll('.persuasion-highlight');
    highlights.forEach(highlight => {
      const parent = highlight.parentNode;
      if (parent) {
        parent.replaceChild(document.createTextNode(highlight.textContent), highlight);
        parent.normalize();
      }
    });
  }
}

// Instantieer de detector
const persuasionDetector = new PersuasionDetector();

// Luister naar berichten van de popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'analyze') {
    const report = persuasionDetector.generateReport();
    sendResponse(report);
  } else if (request.action === 'highlight') {
    persuasionDetector.highlightMatches(request.technique);
    sendResponse({ success: true });
  } else if (request.action === 'removeHighlights') {
    persuasionDetector.removeHighlights();
    sendResponse({ success: true });
  } else if (request.action === 'getShopStatus') {
    // Geef shopping detectie status terug
    if (window.ShoppingDetector) {
      const detector = new ShoppingDetector();
      const shopInfo = detector.detectShop();
      sendResponse({
        isShop: shopInfo.isShop,
        isCheckout: detector.isCheckoutPage,
        isCart: detector.isCartPage,
        domain: shopInfo.domain,
        confidence: shopInfo.confidence
      });
    } else {
      sendResponse({ isShop: false });
    }
  }
  return true; // Houdt het kanaal open voor async response
});

// Voer automatisch analyse uit bij laden
const initialReport = persuasionDetector.generateReport();

// Stuur resultaten naar background script
chrome.runtime.sendMessage({
  action: 'pageAnalyzed',
  report: initialReport
});

console.log('[Persuasion Detector] Pagina geanalyseerd:', initialReport);
