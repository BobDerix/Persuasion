/**
 * Persuasion Patterns - Detectie van overtuigingstechnieken
 * Gebaseerd op Cialdini's principes en andere bekende technieken
 */

const PERSUASION_TECHNIQUES = {
  // Cialdini's 7 principes
  scarcity: {
    name: "Schaarste",
    nameEn: "Scarcity",
    description: "Creëert urgentie door beperkte beschikbaarheid te suggereren",
    icon: "⏳",
    color: "#e74c3c",
    patterns: [
      // Nederlands
      /nog\s*(slechts|maar)\s*\d+\s*(over|beschikbaar|op voorraad)/gi,
      /beperkte?\s*(voorraad|oplage|tijd|aanbod|beschikbaarheid)/gi,
      /op\s*=\s*op/gi,
      /zolang\s*de\s*voorraad\s*strekt/gi,
      /laatste\s*(exempla[a-z]*|stuks?|items?|kans)/gi,
      /bijna\s*(uitverkocht|op)/gi,
      /exclusie[fv]e?\s*(aanbieding|deal|korting)/gi,
      /(eindig|verloopt?|geldig)\s*(vandaag|morgen|binnenkort|over\s*\d+)/gi,
      /tijdelijke\s*(aanbieding|actie|korting|deal)/gi,
      /nu\s*of\s*nooit/gi,
      /mis\s*(het|dit|deze)\s*niet/gi,
      /alleen\s*vandaag/gi,
      /\d+\s*mensen\s*bekijken\s*dit/gi,
      // Engels
      /only\s*\d+\s*(left|remaining|in\s*stock|available)/gi,
      /limited\s*(time|offer|stock|availability|edition)/gi,
      /while\s*(supplies|stocks?)\s*last/gi,
      /hurry/gi,
      /don'?t\s*miss\s*(out|this)/gi,
      /last\s*chance/gi,
      /ending\s*soon/gi,
      /expires?\s*(today|soon|in\s*\d+)/gi,
      /act\s*(now|fast|quickly)/gi,
      /selling\s*fast/gi,
      /high\s*demand/gi,
      /\d+\s*people\s*(are\s*)?(viewing|watching)\s*this/gi,
      /flash\s*sale/gi,
      /countdown/gi
    ]
  },

  socialProof: {
    name: "Sociale Bewijskracht",
    nameEn: "Social Proof",
    description: "Gebruikt het gedrag of de mening van anderen als bewijs",
    icon: "👥",
    color: "#3498db",
    patterns: [
      // Nederlands
      /\d+[.,]?\d*\s*(klanten?|mensen|gebruikers|bezoekers)\s*(kozen|kochten|gebruiken|vertrouwen)/gi,
      /\d+[.,]?\d*[+k]?\s*(reviews?|beoordelingen|sterren)/gi,
      /bestseller/gi,
      /meest\s*(verkocht|populair|gekozen|bekeken)/gi,
      /nummer\s*(1|één|one)\s*(in|van)/gi,
      /\d+%\s*(van\s*(de\s*)?)?(klanten|gebruikers|mensen)\s*(raadt|adviseert|beveelt)/gi,
      /anderen\s*(kochten|bekeken|kozen)\s*ook/gi,
      /populair(e)?\s*(keuze|product|optie)/gi,
      /aanbevolen\s*door/gi,
      /vertrouwd\s*door/gi,
      /tevreden\s*klanten/gi,
      /klantbeoordeling/gi,
      // Engels
      /\d+[.,]?\d*[+k]?\s*(customers?|people|users?)\s*(love|trust|bought|chose|use)/gi,
      /\d+[.,]?\d*[+k]?\s*(reviews?|ratings?|stars?)/gi,
      /best\s*seller/gi,
      /most\s*(popular|viewed|bought|loved)/gi,
      /\#1\s*(rated|choice|seller)/gi,
      /as\s*seen\s*(on|in)/gi,
      /trusted\s*by/gi,
      /join\s*\d+[.,]?\d*[+k]?\s*(others?|customers?|users?|people)/gi,
      /people\s*(also\s*)?(bought|viewed|liked)/gi,
      /trending/gi,
      /top\s*rated/gi,
      /customer\s*favorite/gi,
      /award[- ]?winning/gi
    ]
  },

  authority: {
    name: "Autoriteit",
    nameEn: "Authority",
    description: "Gebruikt experts of autoriteiten om geloofwaardigheid te verhogen",
    icon: "🎓",
    color: "#9b59b6",
    patterns: [
      // Nederlands
      /expert(s|en)?\s*(zeggen|bevelen|adviseren|raden)/gi,
      /onderzoek\s*(toont|wijst\s*uit|bewijst)/gi,
      /wetenschappelijk\s*(bewezen|onderbouwd|aangetoond)/gi,
      /volgens\s*(experts?|onderzoekers?|wetenschappers?|artsen|dokters?)/gi,
      /arts(en)?\s*(bevelen|adviseren|raden)\s*aan/gi,
      /klinisch\s*(getest|bewezen)/gi,
      /gecer?tificeerd/gi,
      /award|prijs\s*gewonnen/gi,
      /officieel|officiële/gi,
      /gepatenteerd/gi,
      /erkend\s*door/gi,
      /keurmerk/gi,
      /ISO\s*\d+/gi,
      // Engels
      /expert(s)?\s*(say|recommend|agree|approve)/gi,
      /research\s*(shows?|proves?|suggests?)/gi,
      /scientifically\s*(proven|tested|backed)/gi,
      /according\s*to\s*(experts?|researchers?|scientists?|doctors?)/gi,
      /doctor(s)?\s*recommend/gi,
      /clinically\s*(tested|proven)/gi,
      /certified/gi,
      /patented/gi,
      /award[- ]?winning/gi,
      /official/gi,
      /endorsed\s*by/gi,
      /featured\s*(in|on)/gi,
      /recognized\s*by/gi,
      /approved\s*by/gi
    ]
  },

  reciprocity: {
    name: "Wederkerigheid",
    nameEn: "Reciprocity",
    description: "Biedt iets gratis aan om een gevoel van verplichting te creëren",
    icon: "🎁",
    color: "#27ae60",
    patterns: [
      // Nederlands
      /gratis\s*(proef|cadeau|geschenk|bonus|sample|monster|verzending|levering|retour)/gi,
      /krijg\s*(gratis|een\s*cadeau|een\s*bonus)/gi,
      /zonder\s*kosten/gi,
      /kosteloos/gi,
      /we\s*geven\s*(je|u)/gi,
      /ontvang\s*(gratis|een\s*cadeau)/gi,
      /als\s*dank/gi,
      /speciaal\s*voor\s*(jou|u)/gi,
      /bonus\s*bij\s*(bestelling|aankoop)/gi,
      /\+ gratis/gi,
      // Engels
      /free\s*(gift|bonus|sample|trial|shipping|delivery|return)/gi,
      /get\s*(it\s*)?free/gi,
      /complimentary/gi,
      /on\s*the\s*house/gi,
      /no\s*(cost|charge|obligation)/gi,
      /we('ll|'re)\s*(giving|offering)\s*(you|away)/gi,
      /as\s*a\s*thank\s*you/gi,
      /bonus\s*(with|included)/gi,
      /\+ free/gi,
      /gift\s*with\s*purchase/gi
    ]
  },

  commitment: {
    name: "Consistentie & Commitment",
    nameEn: "Commitment & Consistency",
    description: "Speelt in op de wens om consistent te blijven met eerdere acties",
    icon: "✅",
    color: "#f39c12",
    patterns: [
      // Nederlands
      /je\s*hebt\s*al/gi,
      /ga\s*zo\s*door/gi,
      /bijna\s*(klaar|daar|af)/gi,
      /voltooi\s*(je|uw)/gi,
      /je\s*bent\s*al\s*begonnen/gi,
      /stap\s*\d+\s*(van|\/)\s*\d+/gi,
      /\d+%\s*voltooid/gi,
      /verlaat\s*je\s*winkelwagen\s*niet/gi,
      /je\s*selectie/gi,
      /je\s*voorkeur/gi,
      // Engels
      /you('ve)?\s*(already|started|began)/gi,
      /keep\s*(going|it\s*up)/gi,
      /almost\s*(done|there|finished|complete)/gi,
      /complete\s*your/gi,
      /step\s*\d+\s*(of|\/)\s*\d+/gi,
      /\d+%\s*(complete|done|finished)/gi,
      /don'?t\s*(abandon|leave)\s*(your\s*)?(cart|checkout)/gi,
      /your\s*(selection|preference|choice)/gi,
      /continue\s*(where\s*you\s*left|shopping|browsing)/gi,
      /finish\s*what\s*you\s*started/gi
    ]
  },

  liking: {
    name: "Sympathie",
    nameEn: "Liking",
    description: "Creëert een band of positief gevoel bij de bezoeker",
    icon: "💖",
    color: "#e91e63",
    patterns: [
      // Nederlands
      /speciaal\s*voor\s*jou/gi,
      /persoonlijk(e)?\s*(aanbieding|aanbeveling|selectie)/gi,
      /op\s*basis\s*van\s*jouw/gi,
      /omdat\s*(je|jij)/gi,
      /wij\s*vinden/gi,
      /ons\s*team/gi,
      /samen\s*met\s*(jou|u)/gi,
      /net\s*als\s*jij/gi,
      /begrijpen\s*we/gi,
      /we\s*helpen\s*(je|u)/gi,
      /onze\s*community/gi,
      // Engels
      /just\s*for\s*you/gi,
      /personali[sz]ed\s*(for\s*you|offer|recommendation)/gi,
      /based\s*on\s*your/gi,
      /because\s*you/gi,
      /we\s*(love|care|understand)/gi,
      /our\s*(team|family|community)/gi,
      /together\s*with\s*you/gi,
      /like\s*you/gi,
      /you('re)?\s*(one\s*of\s*us|special)/gi,
      /we('re)?\s*here\s*(for|to\s*help)\s*you/gi,
      /made\s*with\s*love/gi
    ]
  },

  unity: {
    name: "Eenheid",
    nameEn: "Unity",
    description: "Creëert een gevoel van gedeelde identiteit of groepslidmaatschap",
    icon: "🤝",
    color: "#00bcd4",
    patterns: [
      // Nederlands
      /word\s*(lid|onderdeel|member)/gi,
      /sluit\s*je\s*aan/gi,
      /bij\s*ons/gi,
      /samen/gi,
      /community/gi,
      /club/gi,
      /exclusieve?\s*(leden|members|groep)/gi,
      /insider/gi,
      /vip/gi,
      /familie/gi,
      // Engels
      /join\s*(us|our|the)/gi,
      /become\s*(a\s*)?(member|part)/gi,
      /be\s*part\s*of/gi,
      /together/gi,
      /community/gi,
      /club/gi,
      /exclusive\s*(member|access|group)/gi,
      /insider/gi,
      /vip/gi,
      /family/gi,
      /tribe/gi,
      /belong/gi
    ]
  },

  // Aanvullende technieken
  anchoring: {
    name: "Ankereffect",
    nameEn: "Anchoring",
    description: "Toont een hoge originele prijs om de korting groter te laten lijken",
    icon: "⚓",
    color: "#795548",
    patterns: [
      // Prijspatronen
      /was\s*[€$£]\s*\d+/gi,
      /van\s*[€$£]\s*\d+\s*(voor|naar|nu)/gi,
      /[€$£]\s*\d+[\.,]?\d*\s*[€$£]\s*\d+/gi,
      /originele?\s*prijs/gi,
      /adviesprijs/gi,
      /bespaar\s*[€$£]?\s*\d+/gi,
      /\d+%\s*(korting|off|besparen|besparing|discount)/gi,
      /nu\s*(slechts|maar|alleen)\s*[€$£]?\s*\d+/gi,
      // Engels
      /was\s*[€$£]\s*\d+/gi,
      /from\s*[€$£]\s*\d+/gi,
      /original\s*price/gi,
      /rrp/gi,
      /msrp/gi,
      /save\s*[€$£]?\s*\d+/gi,
      /now\s*(only|just)\s*[€$£]?\s*\d+/gi,
      /compare\s*at/gi
    ]
  },

  fomo: {
    name: "FOMO",
    nameEn: "Fear Of Missing Out",
    description: "Creëert angst om iets te missen",
    icon: "😰",
    color: "#ff5722",
    patterns: [
      // Nederlands
      /mis\s*(het|dit|deze|je\s*kans)\s*niet/gi,
      /niet\s*mislopen/gi,
      /anderen\s*(kochten|bekeken)\s*(dit\s*)?al/gi,
      /wees\s*er\s*snel\s*bij/gi,
      /voor(dat)?\s*(het|ze)\s*(op\s*is|weg\s*(is|zijn)|uitverkocht)/gi,
      /nog\s*\d+\s*(uur|minuten|dagen)/gi,
      /vandaag\s*is\s*de\s*laatste\s*dag/gi,
      // Engels
      /don'?t\s*miss\s*(out|this|it)/gi,
      /before\s*(it'?s|they'?re)\s*(gone|sold\s*out)/gi,
      /be\s*quick/gi,
      /\d+\s*(hours?|minutes?|days?)\s*(left|remaining)/gi,
      /today\s*only/gi,
      /final\s*(hours?|days?|chance)/gi,
      /going\s*fast/gi,
      /everyone\s*(is|'s)\s*(getting|buying|loving)/gi
    ]
  },

  lossAversion: {
    name: "Verliesaversie",
    nameEn: "Loss Aversion",
    description: "Benadrukt wat je kunt verliezen in plaats van winnen",
    icon: "📉",
    color: "#b71c1c",
    patterns: [
      // Nederlands
      /verlies\s*(geen|niet|je)/gi,
      /loop\s*(niet|geen)\s*mis/gi,
      /raak\s*(het|dit)\s*niet\s*kwijt/gi,
      /voor\s*altijd\s*weg/gi,
      /nooit\s*meer\s*(terug|beschikbaar)/gi,
      /je\s*mist/gi,
      /je\s*loopt\s*mis/gi,
      // Engels
      /don'?t\s*(lose|miss)\s*(out|your|this)/gi,
      /you('ll|'re)\s*(missing|losing)/gi,
      /gone\s*forever/gi,
      /never\s*(again|coming\s*back)/gi,
      /risk\s*(losing|missing)/gi,
      /what\s*you('ll|'re)\s*(missing|losing)/gi,
      /protect\s*your/gi
    ]
  },

  decoy: {
    name: "Lokvogel Effect",
    nameEn: "Decoy Effect",
    description: "Gebruikt een derde optie om een andere optie aantrekkelijker te maken",
    icon: "🎯",
    color: "#673ab7",
    patterns: [
      // Pricing tiers
      /basic|starter|standaard/gi,
      /pro(fessional)?|premium|plus/gi,
      /enterprise|business|ultimate/gi,
      /meest\s*(gekozen|populair)/gi,
      /aanbevolen|recommended/gi,
      /best\s*(value|deal|choice)/gi,
      /populairste?\s*(keuze|optie)/gi,
      /most\s*popular/gi
    ]
  },

  framing: {
    name: "Framing",
    nameEn: "Framing",
    description: "Presenteert informatie op een strategische manier",
    icon: "🖼️",
    color: "#009688",
    patterns: [
      // Nederlands
      /slechts\s*[€$£]?\s*\d+\s*(per|\/)\s*(dag|maand|week)/gi,
      /minder\s*dan\s*(een|1)\s*(kopje\s*koffie|euro\s*per\s*dag)/gi,
      /investeer\s*in/gi,
      /\d+x\s*(sneller|beter|sterker)/gi,
      /maar\s*[€$£]?\s*\d+/gi,
      // Engels
      /just\s*[€$£]?\s*\d+\s*(a|per)\s*(day|month|week)/gi,
      /less\s*than\s*(a\s*cup\s*of\s*coffee|\$?\d+\s*a\s*day)/gi,
      /invest\s*in/gi,
      /\d+x\s*(faster|better|stronger|more)/gi,
      /only\s*[€$£]?\s*\d+/gi,
      /not\s*[€$£]?\s*\d+.*but/gi
    ]
  },

  guarantee: {
    name: "Garantie & Risicobeperking",
    nameEn: "Risk Reduction",
    description: "Vermindert het waargenomen risico voor de koper",
    icon: "🛡️",
    color: "#4caf50",
    patterns: [
      // Nederlands
      /geld[\s-]?terug[\s-]?garantie/gi,
      /niet\s*goed[\s,]?\s*geld\s*terug/gi,
      /\d+\s*dagen\s*(retour|bedenktijd|proberen)/gi,
      /zonder\s*risico/gi,
      /gratis\s*(retour|terugsturen)/gi,
      /tevredenheidsgarantie/gi,
      /garantie\s*van\s*\d+/gi,
      /probeer\s*(het\s*)?(gratis|vrijblijvend)/gi,
      /geen\s*verplichtingen?/gi,
      /annuleer\s*wanneer\s*je\s*wilt/gi,
      // Engels
      /money[\s-]?back\s*guarantee/gi,
      /\d+[\s-]?day\s*(return|trial|refund)/gi,
      /risk[\s-]?free/gi,
      /free\s*(returns?|shipping\s*on\s*returns)/gi,
      /satisfaction\s*guarantee/gi,
      /\d+[\s-]?year\s*warranty/gi,
      /try\s*(it\s*)?(free|for\s*free|risk[\s-]?free)/gi,
      /no\s*(obligation|commitment|risk)/gi,
      /cancel\s*(any\s*time|whenever)/gi,
      /hassle[\s-]?free/gi
    ]
  },

  urgency: {
    name: "Urgentie",
    nameEn: "Urgency",
    description: "Creëert tijdsdruk om snelle actie te stimuleren",
    icon: "⚡",
    color: "#ff9800",
    patterns: [
      // Nederlands
      /nu\s*(bestellen|kopen|actie)/gi,
      /vandaag\s*(nog|bestellen)/gi,
      /direct\s*(bestellen|kopen|starten)/gi,
      /wacht\s*niet/gi,
      /bestel\s*snel/gi,
      /laatste\s*kans/gi,
      /nog\s*\d+\s*(uur|minuten|seconden)/gi,
      /timer|countdown|aftellen/gi,
      /verloopt\s*(over|binnenkort)/gi,
      // Engels
      /order\s*now/gi,
      /buy\s*now/gi,
      /act\s*(now|fast|immediately)/gi,
      /don'?t\s*wait/gi,
      /limited\s*time/gi,
      /\d+:\d+:\d+/g, // Timer format
      /expires?\s*(in|soon)/gi,
      /instant\s*(access|download|delivery)/gi,
      /start\s*(now|today|immediately)/gi
    ]
  }
};

// Export voor gebruik in andere scripts
if (typeof window !== 'undefined') {
  window.PERSUASION_TECHNIQUES = PERSUASION_TECHNIQUES;
}
