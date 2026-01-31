# Persuasion Detector - Chrome Extensie

Een Chrome-extensie die overtuigingstechnieken detecteert op webpagina's, gebaseerd op Cialdini's principes en andere bekende overtuigingsstrategieën.

## Gedetecteerde Technieken

### Cialdini's 7 Principes

1. **Schaarste** (Scarcity) - Creëert urgentie door beperkte beschikbaarheid
2. **Sociale Bewijskracht** (Social Proof) - Gebruikt gedrag/mening van anderen als bewijs
3. **Autoriteit** (Authority) - Gebruikt experts om geloofwaardigheid te verhogen
4. **Wederkerigheid** (Reciprocity) - Biedt iets gratis aan om verplichting te creëren
5. **Consistentie & Commitment** - Speelt in op wens om consistent te blijven
6. **Sympathie** (Liking) - Creëert een band of positief gevoel
7. **Eenheid** (Unity) - Creëert gevoel van gedeelde identiteit

### Aanvullende Technieken

- **Ankereffect** (Anchoring) - Hoge originele prijs om korting groter te laten lijken
- **FOMO** (Fear Of Missing Out) - Angst om iets te missen
- **Verliesaversie** (Loss Aversion) - Benadrukt wat je kunt verliezen
- **Lokvogel Effect** (Decoy Effect) - Derde optie maakt andere aantrekkelijker
- **Framing** - Presenteert informatie strategisch
- **Garantie** (Risk Reduction) - Vermindert waargenomen risico
- **Urgentie** (Urgency) - Creëert tijdsdruk

## Installatie

1. Download of clone deze repository
2. Open Chrome en ga naar `chrome://extensions/`
3. Schakel "Developer mode" (Ontwikkelaarsmodus) in (rechtsboven)
4. Klik op "Load unpacked" (Uitgepakte extensie laden)
5. Selecteer de map met de extensie-bestanden

## Gebruik

1. Navigeer naar een willekeurige webpagina
2. Klik op het extensie-icoon in de toolbar
3. Bekijk de analyse met:
   - **Overtuigingsscore** (0-100)
   - **Aantal gevonden technieken**
   - **Totaal aantal matches**
4. Klik op een techniek voor meer details en voorbeelden
5. Gebruik "Markeer op pagina" om matches te highlighten

## Bestandsstructuur

```
Persuasion/
├── manifest.json           # Chrome extensie configuratie
├── popup.html              # Popup interface
├── popup.js                # Popup logica
├── popup.css               # Popup styling
├── content.js              # Content script (pagina analyse)
├── persuasion-patterns.js  # Overtuigingspatronen definities
├── background.js           # Service worker
├── generate-icons.py       # Script om iconen te genereren
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Taal Ondersteuning

De extensie detecteert patronen in zowel Nederlands als Engels.

## Technische Details

- **Manifest Version**: 3 (moderne Chrome extensie standaard)
- **Permissions**: `activeTab`, `storage`
- **Content Scripts**: Draaien automatisch op alle pagina's

## Privacy

- Alle analyse gebeurt lokaal in je browser
- Er worden geen gegevens verstuurd naar externe servers
- Geen tracking of analytics

## Licentie

MIT License - Vrij te gebruiken en aan te passen.
