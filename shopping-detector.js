/**
 * Shopping Detector - Detecteert webshops, winkelwagens en checkout-processen
 */

window.SHOPPING_PATTERNS = {
  // Winkelwagen detectie
  cartButtons: {
    selectors: [
      '[data-action*="cart"]',
      '[data-action*="add-to-bag"]',
      '[class*="add-to-cart"]',
      '[class*="add-to-bag"]',
      '[class*="addtocart"]',
      '[class*="addtobag"]',
      '[id*="add-to-cart"]',
      '[id*="addtocart"]',
      'button[name*="cart"]',
      '.btn-cart',
      '.cart-button',
      '.add-cart',
      '#add-to-cart',
      '[aria-label*="winkelwagen"]',
      '[aria-label*="cart"]',
      '[aria-label*="bag"]',
      '[aria-label*="toevoegen"]'
    ],
    textPatterns: [
      /in\s*(winkel)?wagen/i,
      /add\s*to\s*(cart|bag|basket)/i,
      /toevoegen\s*aan\s*(winkel)?wagen/i,
      /in\s*winkelmand/i,
      /koop\s*nu/i,
      /buy\s*now/i,
      /bestel\s*nu/i,
      /order\s*now/i,
      /direct\s*bestellen/i,
      /nu\s*kopen/i
    ]
  },

  // Checkout pagina detectie
  checkoutPage: {
    urlPatterns: [
      /checkout/i,
      /afrekenen/i,
      /betalen/i,
      /payment/i,
      /kassa/i,
      /order/i,
      /bestellen/i,
      /cart/i,
      /winkelwagen/i,
      /basket/i,
      /bag/i
    ],
    selectors: [
      '[class*="checkout"]',
      '[id*="checkout"]',
      '[class*="payment"]',
      '[id*="payment"]',
      'form[action*="checkout"]',
      'form[action*="payment"]',
      'form[action*="order"]',
      '.order-summary',
      '.cart-summary',
      '.payment-form'
    ],
    textPatterns: [
      /bestelling\s*afronden/i,
      /complete\s*(your\s*)?order/i,
      /plaats\s*bestelling/i,
      /place\s*order/i,
      /betaal\s*nu/i,
      /pay\s*now/i,
      /afrekenen/i,
      /proceed\s*to\s*(checkout|payment)/i,
      /doorgaan\s*naar\s*(betaling|afrekenen)/i,
      /beveiligde?\s*betaling/i,
      /secure\s*(checkout|payment)/i
    ]
  },

  // Betaalmethodes
  paymentMethods: {
    selectors: [
      '[class*="payment-method"]',
      '[class*="payment-option"]',
      '[name*="payment"]',
      'input[type="radio"][name*="pay"]',
      '.ideal-payment',
      '.creditcard-payment',
      '[data-payment-method]',
      'img[alt*="iDEAL"]',
      'img[alt*="PayPal"]',
      'img[alt*="creditcard"]',
      'img[alt*="Mastercard"]',
      'img[alt*="Visa"]',
      'img[alt*="Klarna"]',
      'img[alt*="Afterpay"]'
    ],
    textPatterns: [
      /ideal/i,
      /paypal/i,
      /creditcard/i,
      /credit\s*card/i,
      /mastercard/i,
      /visa/i,
      /klarna/i,
      /afterpay/i,
      /bancontact/i,
      /achteraf\s*betalen/i,
      /pay\s*later/i,
      /apple\s*pay/i,
      /google\s*pay/i
    ]
  },

  // Prijs detectie
  priceIndicators: {
    selectors: [
      '[class*="price"]',
      '[class*="prijs"]',
      '[data-price]',
      '[itemprop="price"]',
      '.product-price',
      '.total-price',
      '.cart-total',
      '.order-total'
    ],
    patterns: [
      /€\s*\d+[,.]\d{2}/g,
      /EUR\s*\d+[,.]\d{2}/gi,
      /\d+[,.]\d{2}\s*€/g,
      /\$\s*\d+[,.]\d{2}/g,
      /£\s*\d+[,.]\d{2}/g
    ]
  },

  // Bekende webshops (domeinen)
  knownShops: [
    'bol.com',
    'coolblue.nl',
    'mediamarkt.nl',
    'amazon.nl',
    'amazon.com',
    'amazon.de',
    'zalando.nl',
    'hm.com',
    'zara.com',
    'ikea.com',
    'wehkamp.nl',
    'albert.nl',
    'ah.nl',
    'jumbo.com',
    'kruidvat.nl',
    'action.com',
    'hema.nl',
    'primark.com',
    'aliexpress.com',
    'wish.com',
    'ebay.nl',
    'ebay.com',
    'etsy.com',
    'asos.com',
    'nike.com',
    'adidas.nl',
    'decathlon.nl',
    'blokker.nl',
    'fonq.nl',
    'praxis.nl',
    'gamma.nl',
    'hornbach.nl',
    'karwei.nl',
    'bijenkorf.nl',
    'about-you.nl',
    'mango.com',
    'uniqlo.com',
    'jdsports.nl',
    'footlocker.nl',
    'boozt.com',
    'otto.nl',
    'lidl-shop.nl',
    'plus.nl',
    'coop.nl',
    'picnic.app',
    'flink.nl',
    'getir.nl',
    'gorillas.io'
  ]
};

class ShoppingDetector {
  constructor() {
    this.isShopPage = false;
    this.isCheckoutPage = false;
    this.isCartPage = false;
    this.detectedElements = {
      cartButtons: [],
      checkoutButtons: [],
      paymentMethods: [],
      prices: []
    };
    this.currentDomain = window.location.hostname.replace('www.', '');
  }

  /**
   * Detecteert of de huidige pagina een webshop is
   */
  detectShop() {
    // Check bekende webshops
    const isKnownShop = window.SHOPPING_PATTERNS.knownShops.some(shop =>
      this.currentDomain.includes(shop.replace('www.', ''))
    );

    // Check shopping-gerelateerde elementen
    const hasShoppingElements = this.detectShoppingElements();

    // Check URL patronen
    const hasShoppingUrl = this.checkUrlPatterns();

    this.isShopPage = isKnownShop || hasShoppingElements || hasShoppingUrl;

    return {
      isShop: this.isShopPage,
      isKnownShop,
      domain: this.currentDomain,
      confidence: this.calculateConfidence(isKnownShop, hasShoppingElements, hasShoppingUrl)
    };
  }

  /**
   * Detecteert shopping-gerelateerde DOM elementen
   */
  detectShoppingElements() {
    let found = false;

    // Detecteer winkelwagen knoppen
    this.detectedElements.cartButtons = this.findCartButtons();
    if (this.detectedElements.cartButtons.length > 0) found = true;

    // Detecteer checkout elementen
    const checkoutSelectors = window.SHOPPING_PATTERNS.checkoutPage.selectors;
    for (const selector of checkoutSelectors) {
      try {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          found = true;
          break;
        }
      } catch (e) {
        // Ongeldige selector, negeren
      }
    }

    // Detecteer betaalmethodes
    this.detectedElements.paymentMethods = this.findPaymentMethods();
    if (this.detectedElements.paymentMethods.length > 0) {
      found = true;
      this.isCheckoutPage = true;
    }

    // Detecteer prijzen
    this.detectedElements.prices = this.findPrices();

    return found;
  }

  /**
   * Vindt winkelwagen knoppen op de pagina
   */
  findCartButtons() {
    const buttons = [];
    const patterns = window.SHOPPING_PATTERNS.cartButtons;

    // Check selectors
    for (const selector of patterns.selectors) {
      try {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
          if (!buttons.includes(el)) {
            buttons.push(el);
          }
        });
      } catch (e) {
        // Ongeldige selector
      }
    }

    // Check text patterns
    const allButtons = document.querySelectorAll('button, a, input[type="submit"], [role="button"]');
    allButtons.forEach(btn => {
      const text = btn.innerText || btn.value || '';
      for (const pattern of patterns.textPatterns) {
        if (pattern.test(text)) {
          if (!buttons.includes(btn)) {
            buttons.push(btn);
          }
          break;
        }
      }
    });

    return buttons;
  }

  /**
   * Vindt betaalmethode elementen
   */
  findPaymentMethods() {
    const methods = [];
    const patterns = window.SHOPPING_PATTERNS.paymentMethods;

    for (const selector of patterns.selectors) {
      try {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => methods.push(el));
      } catch (e) {
        // Ongeldige selector
      }
    }

    return methods;
  }

  /**
   * Vindt prijzen op de pagina
   */
  findPrices() {
    const prices = [];
    const patterns = window.SHOPPING_PATTERNS.priceIndicators;
    const pageText = document.body?.innerText || '';

    for (const pattern of patterns.patterns) {
      const matches = pageText.match(pattern);
      if (matches) {
        matches.forEach(price => {
          if (!prices.includes(price)) {
            prices.push(price);
          }
        });
      }
    }

    return prices;
  }

  /**
   * Checkt URL patronen voor checkout/cart pagina's
   */
  checkUrlPatterns() {
    const url = window.location.href.toLowerCase();
    const path = window.location.pathname.toLowerCase();

    const checkoutPatterns = window.SHOPPING_PATTERNS.checkoutPage.urlPatterns;

    for (const pattern of checkoutPatterns) {
      if (pattern.test(url) || pattern.test(path)) {
        if (/checkout|afrekenen|betalen|payment|kassa/i.test(url)) {
          this.isCheckoutPage = true;
        }
        if (/cart|winkelwagen|basket|bag|winkelmand/i.test(url)) {
          this.isCartPage = true;
        }
        return true;
      }
    }

    return false;
  }

  /**
   * Berekent betrouwbaarheidsscore
   */
  calculateConfidence(isKnownShop, hasElements, hasUrl) {
    let score = 0;
    if (isKnownShop) score += 50;
    if (hasElements) score += 30;
    if (hasUrl) score += 20;
    return Math.min(score, 100);
  }

  /**
   * Haalt product informatie op van de huidige pagina
   */
  getProductInfo() {
    const info = {
      title: this.extractProductTitle(),
      price: this.extractPrice(),
      image: this.extractProductImage(),
      url: window.location.href,
      domain: this.currentDomain,
      timestamp: new Date().toISOString()
    };

    return info;
  }

  /**
   * Extraheert product titel
   */
  extractProductTitle() {
    // Probeer structured data eerst
    const ldJson = document.querySelector('script[type="application/ld+json"]');
    if (ldJson) {
      try {
        const data = JSON.parse(ldJson.textContent);
        if (data.name) return data.name;
        if (data['@graph']) {
          const product = data['@graph'].find(item => item['@type'] === 'Product');
          if (product?.name) return product.name;
        }
      } catch (e) {}
    }

    // Probeer meta tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle?.content) return ogTitle.content;

    // Probeer product titel selectors
    const titleSelectors = [
      '[itemprop="name"]',
      '.product-title',
      '.product-name',
      '#product-title',
      'h1[class*="product"]',
      '.pdp-title',
      '[data-product-title]'
    ];

    for (const selector of titleSelectors) {
      const el = document.querySelector(selector);
      if (el?.textContent?.trim()) {
        return el.textContent.trim();
      }
    }

    // Fallback naar page title
    return document.title;
  }

  /**
   * Extraheert prijs
   */
  extractPrice() {
    // Probeer structured data
    const ldJson = document.querySelector('script[type="application/ld+json"]');
    if (ldJson) {
      try {
        const data = JSON.parse(ldJson.textContent);
        if (data.offers?.price) return parseFloat(data.offers.price);
        if (data['@graph']) {
          const product = data['@graph'].find(item => item['@type'] === 'Product');
          if (product?.offers?.price) return parseFloat(product.offers.price);
        }
      } catch (e) {}
    }

    // Probeer meta tags
    const priceMeta = document.querySelector('meta[property="product:price:amount"]');
    if (priceMeta?.content) return parseFloat(priceMeta.content);

    // Probeer prijs selectors
    const priceSelectors = [
      '[itemprop="price"]',
      '[data-price]',
      '.product-price',
      '.price',
      '.current-price',
      '.sale-price',
      '#product-price',
      '[class*="price"]:not([class*="original"]):not([class*="old"])'
    ];

    for (const selector of priceSelectors) {
      const el = document.querySelector(selector);
      if (el) {
        const priceAttr = el.getAttribute('content') || el.getAttribute('data-price');
        if (priceAttr) return parseFloat(priceAttr);

        const text = el.textContent;
        const match = text.match(/[\d.,]+/);
        if (match) {
          // Converteer naar nummer (handel komma als decimaal)
          const price = match[0].replace('.', '').replace(',', '.');
          return parseFloat(price);
        }
      }
    }

    return null;
  }

  /**
   * Extraheert product afbeelding
   */
  extractProductImage() {
    // Probeer og:image
    const ogImage = document.querySelector('meta[property="og:image"]');
    if (ogImage?.content) return ogImage.content;

    // Probeer product image selectors
    const imgSelectors = [
      '[itemprop="image"]',
      '.product-image img',
      '#product-image',
      '[data-product-image]',
      '.gallery-image img',
      '.pdp-image img'
    ];

    for (const selector of imgSelectors) {
      const el = document.querySelector(selector);
      if (el) {
        const src = el.src || el.getAttribute('data-src') || el.getAttribute('content');
        if (src) return src;
      }
    }

    return null;
  }

  /**
   * Detecteert checkout knoppen en voegt interventie toe
   */
  findCheckoutButtons() {
    const buttons = [];
    const patterns = window.SHOPPING_PATTERNS.checkoutPage.textPatterns;

    const allButtons = document.querySelectorAll('button, a, input[type="submit"], [role="button"]');
    allButtons.forEach(btn => {
      const text = (btn.innerText || btn.value || '').toLowerCase();

      for (const pattern of patterns) {
        if (pattern.test(text)) {
          buttons.push(btn);
          break;
        }
      }
    });

    // Voeg ook specifieke selectors toe
    const checkoutSelectors = [
      '[data-action*="checkout"]',
      '[class*="checkout-btn"]',
      '[class*="place-order"]',
      '[id*="checkout"]',
      '[id*="place-order"]',
      'button[type="submit"][form*="checkout"]',
      '.btn-checkout',
      '.checkout-button',
      '#checkout-button'
    ];

    for (const selector of checkoutSelectors) {
      try {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
          if (!buttons.includes(el)) {
            buttons.push(el);
          }
        });
      } catch (e) {}
    }

    this.detectedElements.checkoutButtons = buttons;
    return buttons;
  }

  /**
   * Genereert een volledig shopping rapport
   */
  generateShoppingReport() {
    const shopInfo = this.detectShop();
    this.findCheckoutButtons();

    return {
      ...shopInfo,
      isCheckoutPage: this.isCheckoutPage,
      isCartPage: this.isCartPage,
      productInfo: this.getProductInfo(),
      detectedElements: {
        cartButtonCount: this.detectedElements.cartButtons.length,
        checkoutButtonCount: this.detectedElements.checkoutButtons.length,
        paymentMethodCount: this.detectedElements.paymentMethods.length,
        priceCount: this.detectedElements.prices.length
      },
      prices: this.detectedElements.prices.slice(0, 10),
      timestamp: new Date().toISOString()
    };
  }
}

// Exporteer voor gebruik in andere scripts
window.ShoppingDetector = ShoppingDetector;
