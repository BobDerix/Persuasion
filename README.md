# Mindful Shopping - Chrome Extensie

Een Chrome-extensie die je helpt bewuster online te winkelen door beïnvloedingstechnieken te detecteren, afkoelperiodes te faciliteren en impulsaankopen te voorkomen.

## Kernfunctionaliteit

### 1. Detectie van Beïnvloedingstechnieken

De extensie detecteert en markeert de volgende overtuigingstechnieken:

#### Cialdini's 7 Principes
- **Schaarste** - "Nog maar X op voorraad", "Laatste stuks"
- **Sociale Bewijskracht** - "X mensen kochten dit", reviews, ratings
- **Autoriteit** - Expert aanbevelingen, certificeringen
- **Wederkerigheid** - Gratis cadeaus, samples
- **Consistentie & Commitment** - Progress bars, "Je bent al begonnen"
- **Sympathie** - Gepersonaliseerde aanbevelingen
- **Eenheid** - Community, exclusieve groepen

#### Aanvullende Technieken
- **Ankereffect** - Doorgestreepte prijzen, "Was €X, nu €Y"
- **FOMO** - "Anderen bekijken dit nu", countdown timers
- **Urgentie** - "Deal eindigt over...", tijdslimitaties
- **Gamificatie** - "Nog €X voor gratis verzending", progress bars

### 2. Webshop & Checkout Detectie

- Herkent automatisch webshops en checkout-pagina's
- Detecteert winkelwagen-knoppen en betaalmethodes
- Activeert interventies op cruciale momenten

### 3. Afkoelperiode Systeem

- Blokkeer impulsaankopen tijdelijk (instelbaar: 12u, 24u, 48u, 72u)
- Sla items op in een verlanglijstje met timestamp
- Ontvang notificatie wanneer de afkoelperiode voorbij is
- Neem dan een bewuste beslissing

### 4. Reflectievragen bij Checkout

Voordat je afrekent, krijg je vragen zoals:
- "Heb je dit artikel al in bezit?"
- "Past dit binnen je maandbudget?"
- "Waarom wil je dit NU kopen?"
- "Op schaal 1-10, hoe noodzakelijk is dit?"
- "Kun je 24 uur wachten met deze beslissing?"

### 5. Budget Tracking & Dashboard

- Houd online uitgaven bij per maand
- Stel een maandbudget in en krijg waarschuwingen
- Bekijk overzicht van "voorkomen" aankopen
- Statistieken van gedetecteerde beïnvloedingstechnieken

## Installatie

1. Download of clone deze repository
2. Open Chrome en ga naar `chrome://extensions/`
3. Schakel "Developer mode" (Ontwikkelaarsmodus) in (rechtsboven)
4. Klik op "Load unpacked" (Uitgepakte extensie laden)
5. Selecteer de map met de extensie-bestanden

## Gebruik

### Detectie Tab
1. Navigeer naar een webshop
2. Klik op het extensie-icoon
3. Bekijk de beïnvloedingsscore (0-100)
4. Klik op technieken voor details
5. Gebruik "Markeer op pagina" om matches te highlighten

### Verlanglijst Tab
- Bekijk items die je hebt uitgesteld
- Zie de resterende afkoeltijd
- Bezoek items wanneer de periode voorbij is
- Verwijder items die je niet meer wilt

### Budget Tab
- Bekijk je maandelijkse uitgaven
- Zie hoeveel budget je nog over hebt
- Bekijk recente aankopen

### Instellingen Tab
- **Extensie actief**: Schakel de extensie in/uit
- **Strictheid niveau**:
  - Mild: Alleen herinneringen
  - Gemiddeld: Reflectievragen bij checkout
  - Streng: Blokkeer checkout tijdelijk
- **Afkoelperiode**: 12u, 24u, 48u, of 72u
- **Maandbudget**: Stel je budget in
- **Whitelist**: Voeg vertrouwde sites toe

## Bestandsstructuur

```
Persuasion/
├── manifest.json           # Chrome extensie configuratie (v3)
├── popup.html              # Popup interface met tabs
├── popup.js                # Popup logica en controllers
├── popup.css               # Popup styling
├── content.js              # Content script (persuasie analyse)
├── persuasion-patterns.js  # 150+ overtuigingspatronen (NL/EN)
├── shopping-detector.js    # Webshop/checkout detectie
├── mindful-shopping.js     # Interventies en reflectievragen
├── background.js           # Service worker (timers, notificaties)
├── generate-icons.py       # Script om iconen te genereren
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Technische Details

- **Manifest Version**: 3 (moderne Chrome extensie standaard)
- **Permissions**:
  - `activeTab` - Toegang tot actieve tab
  - `storage` - Lokale data opslag
  - `alarms` - Timers voor afkoelperiodes
  - `notifications` - Browser notificaties
  - `scripting` - Script injectie

## Taal Ondersteuning

De extensie is volledig in het Nederlands en detecteert patronen in zowel Nederlands als Engels.

## Privacy

- Alle analyse gebeurt lokaal in je browser
- Er worden geen gegevens verstuurd naar externe servers
- Geen tracking of analytics
- Data blijft volledig privé

## Bekende Webshops

De extensie herkent automatisch populaire webshops zoals:
- bol.com, Coolblue, MediaMarkt
- Amazon, Zalando, H&M, Zara
- IKEA, Wehkamp, Albert Heijn
- En 40+ andere bekende shops

## Licentie

MIT License - Vrij te gebruiken en aan te passen.
