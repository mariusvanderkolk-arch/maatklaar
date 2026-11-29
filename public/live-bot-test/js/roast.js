/**
 * Vriendelijke, family-friendly roasts van gebruikersnaam (en optioneel een
 * beschrijving van de profielfoto). Nooit over lichaam, ras of uiterlijk.
 */

const VERBODEN = [
  'dik', 'vette', 'vet ', 'lelijk', 'lelijke', 'lelijkste', 'afzichtelijk',
  'huidskleur', 'blanke', 'zwartje', 'neger', 'ras ', 'etniciteit',
  'homo', 'flikker', 'trans', 'geaardheid', 'gehandicapt', 'mongool',
  'puisten', 'acne', 'kaal als', 'tieten', 'borsten', 'kont', 'piemel',
  'ugly', 'fat ', 'nasty', 'slut', 'whore', 'retard',
];

export function roastIsVeilig(tekst) {
  const t = String(tekst || '').toLowerCase();
  if (!t.trim()) return false;
  return !VERBODEN.some((w) => t.includes(w));
}

export function wilRoast(text) {
  return /\b(roast|roasten|profielfoto|\bpfp\b|mijn foto|roast me|roast mijn)\b/i.test(String(text || ''));
}

const FEAT_KEYS = [
  'maatklaar', 'offerte', 'plattegrond', 'opmeten', 'opmeet', 'factuur',
  'meerwerk', 'oplever', 'tekenen', 'handtekening', 'inkoop', 'aanvraag',
  'badkamer', 'keuken', 'aanbouw', 'stuc', 'schilder', 'gratis', 'pdf',
  'qr', 'whatsapp', 'account', 'btw', 'kvk', 'privacy', 'demo',
];

export function isInhoudelijkeVraag(text) {
  const t = String(text || '').toLowerCase();
  if (!t.trim()) return false;
  if (/^(hoi|hey|hai|hi|hallo|yo|dag)\b/.test(t) && t.length < 18) return false;
  return FEAT_KEYS.some((k) => t.includes(k));
}

const NAAM_ROASTS = [
  (n) => `${n}, die gebruikersnaam klinkt alsof je je offertes nog op een bierviltje typte. Gelukkig is Maatklaar gewoon gratis.`,
  (n) => `${n}, klinkt als iemand die "even snel" zegt en daarna drie meerwerkbonnen nodig heeft. Ik roast je vriendelijk, hoor.`,
  (n) => `Even serieus ${n}: jouw naam verdient een keurige offerte-link. De foto roast ik later nog een keertje, nu even zwaaien.`,
  (n) => `${n}, jij komt de chat binnen alsof de klant al op "tekenen" wil drukken. Rustig, eerst opmeten. En ja, Maatklaar is gratis.`,
  (n) => `Welkom ${n}. Die naam heeft hoofdaannemer-energie, maar de plattegrond teken je toch maar even in Maatklaar.`,
  (n) => `${n}, ik roast je zacht: je naam klinkt als een project dat "bijna klaar" is. Dat kennen we. Offerte eerst, koffie later.`,
];

const CIJFER_ROASTS = [
  (n) => `${n}, al die cijfers achter je naam... alsof je inschrijfnummer al klaarstaat. In Maatklaar vullen we KvK in bij Instellingen, niet in je nickname.`,
  (n) => `${n}, de cijfers in je naam horen bijna op een factuurnummer. Gelukkig maakt Maatklaar die factuur even netjes voor je.`,
];

const KORT_ROASTS = [
  (n) => `${n}, kort en krachtig, net een offerte van twee regels. Ik roast 'm vriendelijk: er mag best een plattegrond bij.`,
  (n) => `${n}? Dat is geen naam, dat is een afkorting op een inkooplijst. Welkom in Opmeet City.`,
];

const PFP_ROASTS = [
  (n) => `${n}, je stuurt je profielfoto het strijdperk in. Ik hou het vriendelijk: stoere vibe, maar een getekende offerte is nóg stoerder.`,
  (n) => `Oké ${n}, profielfoto in beeld. Geen gemene praat: je hebt lef. Nu nog je maten in Maatklaar zetten.`,
  (n) => `${n}, je foto mag in de live. Ik roast 'm zacht: die kop heeft "ik teken zo de offerte" energie. Maatklaar, gratis, maatklaar.nl.`,
];

const GIFT_ROASTS = [
  (n, g) => `Dankjewel ${n} voor ${g}! En je profiel? Vriendelijke roast: je hebt meer stijl dan een offerte zonder plattegrond.`,
  (n, g) => `${n}, ${g} binnen, respect. Kleine roast: jij doneert sneller dan sommige klanten tekenen. Zij kunnen dat in Maatklaar met de vinger.`,
  (n, g) => `Wow ${n}, ${g}! Ik roast je zacht: zo royaal, ik zou bijna een meerwerkbon openen. Dankjewel.`,
];

function kies(lijst) {
  return lijst[Math.floor(Math.random() * lijst.length)];
}

export function roastVanNaam(naam, { heeftPfp = false } = {}) {
  const n = String(naam || 'kijker').trim() || 'kijker';
  if (heeftPfp && Math.random() < 0.7) return kies(PFP_ROASTS)(n);
  if (/\d{2,}/.test(n)) return kies(CIJFER_ROASTS)(n);
  if (n.length <= 3) return kies(KORT_ROASTS)(n);
  return kies(NAAM_ROASTS)(n);
}

export function roastBijCadeau(naam, giftLabel, { heeftPfp = false } = {}) {
  return kies(GIFT_ROASTS)(naam, giftLabel);
}

export function roastMetBeschrijving(naam, beschrijving) {
  const n = String(naam || 'kijker').trim() || 'kijker';
  const d = String(beschrijving || '').trim();
  if (!d) return roastVanNaam(n, { heeftPfp: true });
  return `${n}, vriendelijke roast: ${d} En verder: Maatklaar blijft gewoon gratis, op maatklaar.nl.`;
}
