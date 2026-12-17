/**
 * Offerte als deelbare link. Er is geen server: alle offertegegevens worden gecomprimeerd
 * (lz-string) in de URL-hash gezet: #/offerte-bekijken/<data>. De klant ziet een alleen-lezen
 * weergave en kan akkoord geven via een vooraf ingevuld bericht (WhatsApp, e-mail of kopiëren).
 */
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import { leesCompactPlan } from './planOfferte'
import { formatDatum, isoDatum } from './format'
import { leesMeerwerkInfo } from './meerwerk'
import type { Bedrijf } from './bedrijf'
import { leesVorige, vatSamen } from './herzien'
import { uitCompact, type CompactOntwerp } from './ontwerp/model'

export interface OfferteData {
  v: 1
  /** Per-regel tarieven voor nieuwe projecten; ontbrekend = legacy 21%. */
  tarieven?: { mat: (9 | 21)[]; arb: (9 | 21)[]; onv?: [9 | 21, number][] }
  nr: string
  /** offertedatum YYYY-MM-DD */
  datum: string
  geldigTot: string
  bedrijf: Partial<Pick<Bedrijf, 'naam' | 'contactpersoon' | 'telefoon' | 'email' | 'adres' | 'website' | 'kvk' | 'btw' | 'iban' | 'merkregel'>>
  klant: string
  adres: string
  project: string
  ruimte: string
  maten: string
  /** werkzaamheden: [label, omschrijving] */
  werk: [string, string][]
  /** oppervlakken: [label, waarde] */
  opp: [string, string][]
  /** materialen: [omschrijving, aantal, bedrag, voorbeeldprijs?] */
  mat: [string, string, number, 0 | 1][]
  matTotaal: number
  /** arbeid: [omschrijving, uren] (leeg = zonder arbeid) */
  arb: [string, number][]
  tarief: number
  arbTotaal: number
  /** onvoorzien: [percentage, bedrag] (optioneel) */
  onv?: [number, number]
  totaal: number
  notities: string
  /** aannames en niet inbegrepen (optioneel) */
  aannames?: string
  betaaltermijn: string
  /** soort prijsafspraak; ontbreekt = indicatieve raming */
  prijsSoort?: 'richt' | 'vast'
  /** uitvoering: wanneer en hoe lang */
  uitvoering?: string
  /** algemene voorwaarden / garantie van de aannemer */
  voorwaarden?: string
  prijsTekst: string
  /** meerwerkbon (alleen bij meer-/minderwerk) */
  mw?: import('./meerwerk').MeerwerkInfo
  /** ruimte-ontwerp (compact), optioneel */
  ow?: CompactOntwerp
  /** opmeten-plattegrond met eigen indeling (optioneel) */
  pl?: import('./planOfferte').CompactPlan
  /** herziene offerte: samenvatting van de vorige gedeelde versie (zie herzien.ts) */
  vorige?: import('./herzien').VorigeVersie
}

const MAX_LINK = 12_000

export function codeerOfferte(d: OfferteData): string {
  return compressToEncodedURIComponent(JSON.stringify(d))
}

const isStr = (x: unknown): x is string => typeof x === 'string'
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const str = (x: unknown, max = 400) => (isStr(x) ? x.slice(0, max) : '')

/** Leest en controleert offertegegevens uit een link. Gooit een Nederlandse foutmelding bij ongeldige data. */
export function decodeerOfferte(code: string): OfferteData {
  if (!code || code.length > MAX_LINK) throw new Error('Deze offerte-link is onvolledig of te lang.')
  let ruw: unknown
  try {
    const json = decompressFromEncodedURIComponent(code)
    if (!json) throw new Error()
    ruw = JSON.parse(json)
  } catch {
    throw new Error('Deze offerte-link kon niet worden gelezen. Controleer of je de volledige link hebt gekopieerd.')
  }
  return leesOfferte(ruw)
}

/** Controleert en normaliseert ruwe offertegegevens (uit een link of van de server). */
export function leesOfferte(ruw: unknown): OfferteData {
  const o = ruw as Record<string, unknown>
  if (!o || typeof o !== 'object' || o.v !== 1 || !isStr(o.nr) || !isNum(o.totaal) || !Array.isArray(o.mat)) {
    throw new Error('Deze offerte-link bevat geen geldige offerte.')
  }
  const b = (o.bedrijf && typeof o.bedrijf === 'object' ? o.bedrijf : {}) as Record<string, unknown>
  const paren = (x: unknown): [string, string][] =>
    Array.isArray(x) ? x.filter((r) => Array.isArray(r)).slice(0, 60).map((r) => [str(r[0], 120), str(r[1], 200)]) : []
  return {
    v: 1,
    nr: str(o.nr, 40),
    datum: str(o.datum, 10),
    geldigTot: str(o.geldigTot, 10),
    bedrijf: {
      ...Object.fromEntries(
        ['naam', 'contactpersoon', 'telefoon', 'email', 'adres', 'website', 'kvk', 'btw', 'iban'].map((k) => [k, str(b[k], 160)]).filter(([, v]) => v),
      ),
      // alleen een expliciete "uit" van de vakman reist mee; ontbrekend = merkregel aan
      ...(b.merkregel === false ? { merkregel: false } : {}),
    },
    klant: str(o.klant, 120),
    adres: str(o.adres, 200),
    project: str(o.project, 120),
    ruimte: str(o.ruimte, 40),
    maten: str(o.maten, 80),
    werk: paren(o.werk),
    opp: paren(o.opp),
    mat: (o.mat as unknown[])
      .filter((r): r is unknown[] => Array.isArray(r))
      .slice(0, 120)
      .map((r) => [str(r[0], 160), str(r[1], 60), isNum(r[2]) ? r[2] : 0, r[3] ? 1 : 0]),
    ...(o.tarieven && typeof o.tarieven === 'object' ? { tarieven: leesTarieven(o.tarieven, indexen(o.mat, 120), indexen(o.arb, 40), Array.isArray(o.onv) && isNum(o.onv[1]) ? o.onv[1] : 0) } : {}),
    matTotaal: isNum(o.matTotaal) ? o.matTotaal : 0,
    arb: Array.isArray(o.arb) ? o.arb.filter((r): r is unknown[] => Array.isArray(r)).slice(0, 40).map((r) => [str(r[0], 120), isNum(r[1]) ? r[1] : 0]) : [],
    tarief: isNum(o.tarief) ? o.tarief : 0,
    arbTotaal: isNum(o.arbTotaal) ? o.arbTotaal : 0,
    ...(Array.isArray(o.onv) && isNum(o.onv[0]) && isNum(o.onv[1]) ? { onv: [o.onv[0], o.onv[1]] as [number, number] } : {}),
    totaal: o.totaal as number,
    notities: str(o.notities, 2000),
    ...(str(o.aannames, 2000).trim() ? { aannames: str(o.aannames, 2000) } : {}),
    betaaltermijn: str(o.betaaltermijn, 400),
    ...(o.prijsSoort === 'richt' || o.prijsSoort === 'vast' ? { prijsSoort: o.prijsSoort } : {}),
    ...(str(o.uitvoering, 160).trim() ? { uitvoering: str(o.uitvoering, 160) } : {}),
    ...(str(o.voorwaarden, 600).trim() ? { voorwaarden: str(o.voorwaarden, 600) } : {}),
    prijsTekst: str(o.prijsTekst, 400),
    ...(uitCompact(o.ow) ? { ow: o.ow as CompactOntwerp } : {}),
    ...(leesCompactPlan(o.pl) ? { pl: leesCompactPlan(o.pl) } : {}),
    ...(leesMeerwerkInfo(o.mw) ? { mw: leesMeerwerkInfo(o.mw) } : {}),
    ...(leesVorige(o.vorige) ? { vorige: leesVorige(o.vorige) } : {}),
  }
}

/** Volledige link naar de klantweergave. */
export function offerteLink(d: OfferteData, basis = `${location.origin}${location.pathname}`): string {
  return `${basis}#/offerte-bekijken/${codeerOfferte(d)}`
}

/** Telefoonnummer voor wa.me: alleen cijfers, internationaal (NL: 06… → 316…). */
export function waNummer(tel: string): string {
  let n = tel.replace(/[^\d+]/g, '')
  if (n.startsWith('+')) n = n.slice(1)
  else if (n.startsWith('00')) n = n.slice(2)
  else if (n.startsWith('0')) n = `31${n.slice(1)}`
  return n.replace(/\D/g, '')
}

const eur = (n: number) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n)
const datumNl = (iso: string) =>
  iso ? formatDatum({ day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }, isoDatum(iso)) : ''

/** Bericht van de klant terug naar de aannemer. */
export function akkoordBericht(d: OfferteData, naam: string, opmerking: string, vandaagIso: string): string {
  const aan = d.bedrijf.contactpersoon || d.bedrijf.naam || 'aannemer'
  return [
    `Beste ${aan},`,
    '',
    `Hierbij geef ik akkoord op offerte ${d.nr}${d.project ? ` (${d.project})` : ''} van ${datumNl(d.datum)}, totaal ${eur(d.totaal)} incl. btw.`,
    ...(opmerking.trim() ? ['', `Opmerking: ${opmerking.trim()}`] : []),
    '',
    `Naam: ${naam.trim()}`,
    `Datum akkoord: ${datumNl(vandaagIso)}`,
    '',
    'Met vriendelijke groet,',
    naam.trim(),
  ].join('\n')
}

export const whatsappLink = (tel: string, tekst: string) => `https://wa.me/${tel ? waNummer(tel) : ''}?text=${encodeURIComponent(tekst)}`
export const mailtoLink = (email: string, onderwerp: string, tekst: string) =>
  `mailto:${encodeURIComponent(email).replace(/%40/g, '@')}?subject=${encodeURIComponent(onderwerp)}&body=${encodeURIComponent(tekst)}`

export { datumNl }

/**
 * Herziene offerte: voegt de samenvatting van de vorige gedeelde versie toe (op basis van de code die bij het delen is bewaard).
 * Ongeldige of gelijke vorige versie → offerte ongewijzigd.
 */
export function metVorige(d: OfferteData, vorigeCode: string | undefined): OfferteData {
  if (!vorigeCode || d.mw) return d
  try {
    const v = decodeerOfferte(vorigeCode)
    if (codeerOfferte({ ...v, vorige: undefined }) === codeerOfferte({ ...d, vorige: undefined })) return d
    return { ...d, vorige: vatSamen(v) }
  } catch {
    return d
  }
}

/** Onbekende/ontbrekende tarieven worden nooit stilzwijgend 9%. */
const indexen = (x: unknown, max: number): number[] => Array.isArray(x) ? x.map((r, i) => Array.isArray(r) ? i : -1).filter((i) => i >= 0).slice(0, max) : []
function leesTarieven(x: unknown, mat: number[], arb: number[], onvBedrag: number): NonNullable<OfferteData['tarieven']> {
  const o = x as { mat?: unknown[]; arb?: unknown[]; onv?: unknown[] }
  const onv: [9 | 21, number][] = Array.isArray(o.onv) ? o.onv.filter((r): r is [9 | 21, number] => Array.isArray(r) && (r[0] === 9 || r[0] === 21) && isNum(r[1]) && r[1] >= 0).slice(0, 2) : []
  return { mat: mat.map((i) => Array.isArray(o.mat) && o.mat[i] === 9 ? 9 : 21), arb: arb.map((i) => Array.isArray(o.arb) && o.arb[i] === 9 ? 9 : 21), ...(onv.length && Math.abs(onv.reduce((s, r) => s + r[1], 0) - onvBedrag) < .005 ? { onv } : {}) }
}
export interface OfferteBtwRegel { tarief: 9 | 21; incl: number; grondslag: number; btw: number }
/** Btw-specificatie van de offerte: per tarief het bedrag incl. btw, de grondslag (excl.) en het btw-bedrag. */
export function offerteBtwSpecificatie(d: OfferteData): OfferteBtwRegel[] {
  const incl: Record<9 | 21, number> = { 9: 0, 21: 0 }
  d.mat.forEach((r, i) => { incl[d.tarieven?.mat[i] ?? 21] += r[2] })
  d.arb.forEach((r, i) => { incl[d.tarieven?.arb[i] ?? 21] += r[1] * d.tarief })
  if (d.onv && d.onv[1] > 0) for (const [tarief, bedrag] of d.tarieven?.onv ?? [[21, d.onv[1]] as [9 | 21, number]]) incl[tarief] += bedrag
  const cent = (n: number) => Math.round(n * 100) / 100
  return ([9, 21] as const).filter((t) => Math.abs(incl[t]) > 0.004).map((tarief) => {
    const grondslag = cent(incl[tarief] / (1 + tarief / 100))
    return { tarief, incl: cent(incl[tarief]), grondslag, btw: cent(incl[tarief] - grondslag) }
  })
}
export function offerteBtwTekst(d: OfferteData): string {
  if (!d.tarieven) return 'incl. 21% btw'
  const tarieven = new Set([...d.tarieven.mat, ...d.tarieven.arb, ...(d.onv?.[1] ? d.tarieven.onv?.map((r) => r[0]) ?? [21] : [])])
  return tarieven.has(9) ? tarieven.has(21) ? 'incl. 9% en 21% btw (per regel vermeld)' : 'incl. 9% btw' : 'incl. 21% btw'
}


export interface GegevensPunt {
  id: string
  soort: 'verplicht' | 'advies'
  tekst: string
}

/**
 * Welke gegevens ontbreken er nog op deze offerte? Een offerte hoeft niet aan de factuureisen te voldoen, maar naam, adres,
 * KvK-nummer en btw-id horen er volgens de KvK ook op (en je klant ziet dan direct met wie hij zaken doet). Verandert niets.
 */
export function offerteGegevensControle(d: Pick<OfferteData, 'bedrijf' | 'klant' | 'adres' | 'betaaltermijn'>): GegevensPunt[] {
  const b = d.bedrijf
  const p: GegevensPunt[] = []
  if (!b.naam?.trim()) p.push({ id: 'naam', soort: 'verplicht', tekst: 'Je bedrijfsnaam ontbreekt.' })
  if (!b.adres?.trim()) p.push({ id: 'adres', soort: 'verplicht', tekst: 'Je adres ontbreekt.' })
  if (!b.kvk?.trim()) p.push({ id: 'kvk', soort: 'verplicht', tekst: 'Je KvK-nummer ontbreekt. De KvK vraagt dit ook op je offertes.' })
  if (!b.btw?.trim()) p.push({ id: 'btw', soort: 'advies', tekst: 'Je btw-id ontbreekt. Je hebt het nodig op je factuur.' })
  if (!b.telefoon?.trim() && !b.email?.trim()) p.push({ id: 'contact', soort: 'advies', tekst: 'Geen telefoonnummer of e-mail: hoe bereikt je klant je?' })
  if (!d.klant.trim() || !d.adres.trim()) p.push({ id: 'klant', soort: 'advies', tekst: 'Naam of adres van je klant ontbreekt (Project bewerken).' })
  return p
}
