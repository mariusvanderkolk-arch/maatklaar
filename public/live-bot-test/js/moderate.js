/**
 * Lichte moderatie: geen beledigingen voorlezen, geen persoonsgegevens, spam overslaan.
 * De lijst is bewust niet volledig; bij twijfel overslaan.
 */

const SCHEURDEN = [
  // NL
  'kanker', 'kkr', 'kkrlijer', 'tyfus', 'tering', 'teringlijer', 'godver', 'godverdomme',
  'hoer', 'hoerenzoon', 'slet', 'stoephoer', 'neuk', 'neuken', 'neuker',
  'flikker', 'homo ', 'kankerw', 'mongool', 'mongolen', 'debiel', 'idioot',
  'nsb', 'nazi', 'hitler', 'pedo', 'pedofil', 'verkracht',
  // EN
  'fuck', 'fucking', 'shithead', 'asshole', 'bitch', 'slut', 'whore',
  'nigger', 'nigga', 'faggot', 'retard', 'rape', 'rapist',
];

const PERSOONSVRAGEN = [
  /\b(bsn|sofinummer|sofi-nummer)\b/i,
  /\b(iban|rekeningnummer|bankrekening|creditcard|pin\s?code|cvv)\b/i,
  /\b(wachtwoord|password|inlogcode|2fa|sms[- ]?code)\b/i,
  /\b(paspoort|rijbewijs|identiteitskaart|kopie id|id[- ]kaart)\b/i,
  /\b(wat is (je|jouw|zijn|haar) (adres|telefoon|nummer|mail|e-?mail|wachtwoord))\b/i,
  /\b(waar woon|stuur (me|mij) (je|jouw) (adres|nummer|rekening))\b/i,
  /\b(telefoonnummer|mobiele nummer|privénummer)\b/i,
];

const URL_RE = /https?:\/\/|www\.\S+|\w+\.(com|nl|net|org|be|de)\b/i;

function normaliseer(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/\$/g, 's')
    .replace(/@/g, 'a');
}

function bevatScheldwoord(tekst) {
  const n = ` ${normaliseer(tekst)} `;
  return SCHEURDEN.some((w) => n.includes(w));
}

export function isBeledigend(tekst) {
  return bevatScheldwoord(tekst);
}

export function vraagtPersoonsgegevens(tekst) {
  const t = String(tekst || '');
  return PERSOONSVRAGEN.some((re) => re.test(t));
}

export function isSpam(tekst) {
  const t = String(tekst || '').trim();
  if (!t) return true;
  if (t.length > 240) return true;
  if (/(.)\1{7,}/.test(t)) return true;
  const letters = t.replace(/\s/g, '');
  if (letters.length >= 8 && new Set(letters.toLowerCase()).size <= 2) return true;
  const urls = t.match(/https?:\/\/\S+/gi) || [];
  if (urls.length >= 2) return true;
  if (URL_RE.test(t) && t.length < 40) return true;
  return false;
}

export function knipTekst(tekst, max = 200) {
  const t = String(tekst || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  return t.slice(0, max - 1).trimEnd() + '…';
}

export function veiligeWeergavenaam(naam) {
  const n = String(naam || '').trim();
  if (!n || bevatScheldwoord(n) || /[<>]/.test(n) || n.length > 24) return 'een kijker';
  // geen rare reeksen
  if (/(.)\1{5,}/.test(n)) return 'een kijker';
  return n.replace(/^@/, '');
}

export function beoordeelBericht({ text = '', user = '' } = {}) {
  const t = String(text || '').trim();
  if (isBeledigend(user)) {
    return { ok: false, reden: 'naam', weergavenaam: 'een kijker' };
  }
  const weergavenaam = veiligeWeergavenaam(user);
  if (!t) return { ok: false, reden: 'leeg', weergavenaam };
  if (isBeledigend(t)) return { ok: false, reden: 'schelden', weergavenaam };
  if (isSpam(t)) return { ok: false, reden: 'spam', weergavenaam };
  if (vraagtPersoonsgegevens(t)) {
    return { ok: 'privacy', reden: 'privacy', weergavenaam, tekst: knipTekst(t) };
  }
  return { ok: true, weergavenaam, tekst: knipTekst(t) };
}

export function antwoordIsVeilig(tekst) {
  const t = String(tekst || '');
  if (!t.trim()) return false;
  if (isBeledigend(t)) return false;
  if (/slimmer\s*wonen/i.test(t)) return false;
  if (/\bafbouw(er|ers|werk)?\b/i.test(t) && /marius/i.test(t)) return false;
  return true;
}
