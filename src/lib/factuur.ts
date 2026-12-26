/**
 * Facturen: aangemaakt vanuit een offerte, met eigen nummering (los van offertenummers),
 * btw-specificatie per tarief (9% en/of 21%) en betaalstatus. Pure functies (testbaar).
 *
 * Offertebedragen zijn inclusief het per regel vastgelegde btw-tarief (oude offertes: 21%). Op de factuur bewaren we per regel het bedrag
 * excl. btw; het btw-tarief wordt daarover berekend. Bij schilder-/stucwerk kan ook materiaal op 9% staan
 * (woning ouder dan 2 jaar); bij andere projecten geldt 9% alleen voor arbeid en blijven materialen 21%.
 */
import type { OfferteData } from './offerte'
import { plusDagen } from './planning'
import { formatDatum, isoDatum } from './format'
import { btwGeldig, ibanGeldig, kvkGeldig } from './bedrijf'

export type BtwTarief = 21 | 9
export type FactuurStatus = 'concept' | 'verzonden' | 'betaald'
export type EffectieveStatus = FactuurStatus | 'te-laat'

export interface FactuurRegel {
  id: string
  soort: 'materiaal' | 'arbeid'
  omschrijving: string
  /** bijv. "3 × doos 1,44 m²" of "6 uur × € 45,45" */
  detail: string
  /** bedrag excl. btw in euro (op centen) */
  excl: number
  btw: BtwTarief
}

export interface Factuur {
  id: string
  nummer: string
  projectId: string
  offerteNummer: string
  /** factuurdatum YYYY-MM-DD */
  datum: string
  vervaldatum: string
  status: FactuurStatus
  verzondenOp?: string
  betaaldOp?: string
  bedrijf: OfferteData['bedrijf']
  klant: string
  adres: string
  project: string
  regels: FactuurRegel[]
  notitie: string
  aangemaakt: number
  /** datum waarop het werk is geleverd/uitgevoerd (YYYY-MM-DD); ontbreekt = factuurdatum */
  leverdatum?: string
  /** btw-id van de klant (verplicht bij 'btw verlegd') */
  klantBtw?: string
  /** btw verlegd naar de opdrachtgever (onderaanneming in de bouw): geen btw in rekening, regels tonen het tarief 'alsof niet verlegd' */
  btwVerlegd?: boolean
  /** creditfactuur: nummer van de factuur die hiermee wordt gecorrigeerd */
  creditVan?: string
}

export const STATUS_LABEL: Record<EffectieveStatus, string> = { concept: 'Concept', verzonden: 'Verzonden', betaald: 'Betaald', 'te-laat': 'Te laat' }

const cent = (n: number) => Math.round(n * 100) / 100

/** Volgnummer uit een factuurnummer, bijv. "F-2026-012" → 12. */
export function volgnummerUit(nummer: string, prefix: string): number | null {
  if (!nummer.startsWith(prefix)) return null
  const m = nummer.match(/(\d+)$/)
  return m ? parseInt(m[1], 10) : null
}

/**
 * Volgend factuurnummer. Neemt het hoogste van de teller en de bestaande facturen (+1), zodat
 * nummers nooit dalen of dubbel voorkomen, ook niet na het terugzetten van een back-up.
 */
export function volgendFactuurnummer(prefix: string, teller: number, bestaande: string[], jaar: number): { nummer: string; volgendeTeller: number } {
  const hoogste = bestaande.reduce((m, n) => Math.max(m, volgnummerUit(n, prefix) ?? 0), 0)
  const nr = Math.max(1, Math.floor(teller) || 1, hoogste + 1)
  return { nummer: `${prefix}${jaar}-${String(nr).padStart(3, '0')}`, volgendeTeller: nr + 1 }
}

export const vervaldatumVoor = (datum: string, dagen: number) => plusDagen(datum, Math.max(0, Math.round(dagen || 14)))

/** Maakt een (concept)factuur van de offertegegevens. Offertebedragen zijn inclusief het per regel vastgelegde btw-tarief (legacy 21%). */
export function maakFactuur(d: OfferteData, o: { id: string; nummer: string; projectId: string; datum: string; betaalDagen: number; nu: number; uid: () => string }): Factuur {
  const regels: FactuurRegel[] = [
    ...d.mat.map(([oms, aantal, bedrag], i) => ({ id: o.uid(), soort: 'materiaal' as const, omschrijving: oms, detail: aantal, excl: cent(bedrag / (1 + (d.tarieven?.mat[i] ?? 21) / 100)), btw: (d.tarieven?.mat[i] ?? 21) as BtwTarief })),
    ...d.arb.map(([oms, uren], i) => ({
      id: o.uid(),
      soort: 'arbeid' as const,
      omschrijving: oms,
      detail: `${String(Math.round(uren * 10) / 10).replace('.', ',')} uur × € ${(d.tarief / (1 + (d.tarieven?.arb[i] ?? 21) / 100)).toFixed(2).replace('.', ',')}`,
      excl: cent(uren * d.tarief / (1 + (d.tarieven?.arb[i] ?? 21) / 100)),
      btw: (d.tarieven?.arb[i] ?? 21) as BtwTarief,
    })),
    ...(d.onv && d.onv[1] > 0
      ? (d.tarieven?.onv ?? [[21, d.onv[1]] as [BtwTarief, number]]).map(([btw, bedrag]) => ({ id: o.uid(), soort: 'materiaal' as const, omschrijving: `Onvoorzien (${String(d.onv![0]).replace('.', ',')}%)`, detail: 'stelpost', excl: cent(bedrag / (1 + btw / 100)), btw }))
      : []),
  ]
  // Afronding: elke regel wordt excl. btw op centen afgerond; daardoor kan het
  // factuurtotaal een cent afwijken van het offertetotaal. Verwerk dat kleine
  // verschil in de grootste regel, zodat factuur en offerte exact gelijk zijn
  // en grondslag + btw per tarief blijft kloppen.
  const verschil = cent(d.totaal - btwOverzicht(regels).totaalIncl)
  if (verschil !== 0 && Math.abs(verschil) <= 0.1 && regels.length > 0) {
    const idx = regels.reduce((best, r, i) => (Math.abs(r.excl) > Math.abs(regels[best].excl) ? i : best), 0)
    for (const deltaCent of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10]) {
      if (Math.sign(deltaCent) !== Math.sign(verschil)) continue
      const proef = regels.map((r, i) => (i === idx ? { ...r, excl: cent(r.excl + deltaCent / 100) } : r))
      if (btwOverzicht(proef).totaalIncl === cent(d.totaal)) {
        regels[idx] = proef[idx]
        break
      }
    }
  }
  return {
    id: o.id,
    nummer: o.nummer,
    projectId: o.projectId,
    offerteNummer: d.nr,
    datum: o.datum,
    vervaldatum: vervaldatumVoor(o.datum, o.betaalDagen),
    status: 'concept',
    bedrijf: d.bedrijf,
    klant: d.klant,
    adres: d.adres,
    project: d.project,
    regels,
    notitie: '',
    aangemaakt: o.nu,
  }
}

export interface BtwOverzicht {
  perTarief: { tarief: BtwTarief; grondslag: number; btw: number }[]
  totaalExcl: number
  totaalBtw: number
  totaalIncl: number
}

/**
 * Btw-specificatie: grondslag en btw per tarief (afgerond op centen per tarief).
 * Bij `verlegd` (btw verlegd) is het btw-bedrag 0; de grondslag blijft per tarief zichtbaar, zoals de Belastingdienst vraagt.
 */
export function btwOverzicht(regels: FactuurRegel[], verlegd = false): BtwOverzicht {
  const perTarief = ([21, 9] as BtwTarief[])
    .map((tarief) => {
      const grondslag = cent(regels.filter((r) => r.btw === tarief).reduce((s, r) => s + r.excl, 0))
      return { tarief, grondslag, btw: verlegd ? 0 : cent((grondslag * tarief) / 100) }
    })
    .filter((t) => regels.some((r) => r.btw === t.tarief))
  const totaalExcl = cent(perTarief.reduce((s, t) => s + t.grondslag, 0))
  const totaalBtw = cent(perTarief.reduce((s, t) => s + t.btw, 0))
  return { perTarief, totaalExcl, totaalBtw, totaalIncl: cent(totaalExcl + totaalBtw) }
}

/** Btw-specificatie van een factuur (houdt rekening met 'btw verlegd'). */
export const factuurBtw = (f: Pick<Factuur, 'regels' | 'btwVerlegd'>): BtwOverzicht => btwOverzicht(f.regels, !!f.btwVerlegd)

/** Status inclusief "te laat": een verzonden factuur waarvan de vervaldatum voorbij is. */
export function effectieveStatus(f: Pick<Factuur, 'status' | 'vervaldatum'>, vandaagIso: string): EffectieveStatus {
  if (f.status === 'verzonden' && vandaagIso > f.vervaldatum) return 'te-laat'
  return f.status
}

export function dagenTeLaat(f: Pick<Factuur, 'vervaldatum'>, vandaagIso: string): number {
  const ms = Date.parse(`${vandaagIso}T12:00:00Z`) - Date.parse(`${f.vervaldatum}T12:00:00Z`)
  return Math.max(0, Math.round(ms / 86_400_000))
}

/** Totalen voor het overzicht. */
export function factuurTotalen(facturen: Factuur[], vandaagIso: string) {
  const t = { open: 0, teLaat: 0, betaald: 0, concept: 0, aantalTeLaat: 0 }
  for (const f of facturen) {
    const bedrag = factuurBtw(f).totaalIncl
    const s = effectieveStatus(f, vandaagIso)
    if (s === 'betaald') t.betaald += bedrag
    else if (s === 'concept') t.concept += bedrag
    else {
      t.open += bedrag
      if (s === 'te-laat') {
        t.teLaat += bedrag
        t.aantalTeLaat++
      }
    }
  }
  return { ...t, open: cent(t.open), teLaat: cent(t.teLaat), betaald: cent(t.betaald), concept: cent(t.concept) }
}

/** Controleert een factuur uit een back-up; null als onbruikbaar. */
export function normaliseerFactuur(x: unknown): Factuur | null {
  const f = x as Partial<Factuur>
  if (!f || typeof f !== 'object' || typeof f.id !== 'string' || typeof f.nummer !== 'string' || !Array.isArray(f.regels)) return null
  const iso = (s: unknown, std: string) => (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : std)
  const datum = iso(f.datum, new Date().toISOString().slice(0, 10))
  const regels = f.regels
    .filter((r): r is FactuurRegel => !!r && typeof r === 'object' && typeof r.omschrijving === 'string' && typeof r.excl === 'number' && Number.isFinite(r.excl))
    .map((r) => ({ ...r, id: String(r.id ?? Math.random()), soort: r.soort === 'arbeid' ? 'arbeid' : 'materiaal', detail: String(r.detail ?? ''), btw: r.btw === 9 ? 9 : 21 }) as FactuurRegel)
  return {
    id: f.id,
    nummer: f.nummer,
    projectId: String(f.projectId ?? ''),
    offerteNummer: String(f.offerteNummer ?? ''),
    datum,
    vervaldatum: iso(f.vervaldatum, vervaldatumVoor(datum, 14)),
    status: f.status === 'verzonden' || f.status === 'betaald' ? f.status : 'concept',
    verzondenOp: typeof f.verzondenOp === 'string' ? f.verzondenOp : undefined,
    betaaldOp: typeof f.betaaldOp === 'string' ? f.betaaldOp : undefined,
    bedrijf: f.bedrijf && typeof f.bedrijf === 'object' ? f.bedrijf : {},
    klant: String(f.klant ?? ''),
    adres: String(f.adres ?? ''),
    project: String(f.project ?? ''),
    regels,
    notitie: String(f.notitie ?? ''),
    aangemaakt: typeof f.aangemaakt === 'number' ? f.aangemaakt : Date.now(),
    ...(typeof f.leverdatum === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f.leverdatum) ? { leverdatum: f.leverdatum } : {}),
    ...(typeof f.klantBtw === 'string' && f.klantBtw.trim() ? { klantBtw: f.klantBtw.trim().slice(0, 20) } : {}),
    ...(f.btwVerlegd === true ? { btwVerlegd: true } : {}),
    ...(typeof f.creditVan === 'string' && f.creditVan.trim() ? { creditVan: f.creditVan.trim().slice(0, 40) } : {}),
  }
}

const eur = (n: number) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n)
const datumNl = (iso: string) => formatDatum({ day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }, isoDatum(iso))

/** Korte tekst voor delen (Web Share / kopiëren). */
export function factuurTekst(f: Factuur): string {
  const o = factuurBtw(f)
  const b = f.bedrijf
  return [
    `Factuur ${f.nummer}${b.naam ? ` van ${b.naam}` : ''}`,
    f.project ? `Project: ${f.project}` : null,
    `Factuurdatum: ${datumNl(f.datum)}`,
    `Totaal: ${eur(o.totaalIncl)} (incl. ${eur(o.totaalBtw)} btw)`,
    '',
    `Graag voldoen vóór ${datumNl(f.vervaldatum)}${b.iban ? ` op ${b.iban}${b.naam ? ` t.n.v. ${b.naam}` : ''}` : ''}, o.v.v. ${f.nummer}.`,
  ]
    .filter((r): r is string => typeof r === 'string')
    .join('\n')
}

/** Termijnen: percentages die samen 100 zijn, elk groter dan 0 (max. 6 termijnen). */
export function geldigeTermijnen(pcts: number[]): boolean {
  if (pcts.length < 1 || pcts.length > 6) return false
  if (pcts.some((p) => !Number.isFinite(p) || p <= 0)) return false
  return Math.abs(pcts.reduce((s, p) => s + p, 0) - 100) < 0.001
}

export const TERMIJN_VOORSTELLEN: { label: string; pcts: number[] }[] = [
  { label: 'In één keer', pcts: [100] },
  { label: '30 / 60 / 10%', pcts: [30, 60, 10] },
  { label: '50 / 50%', pcts: [50, 50] },
  { label: '40 / 40 / 20%', pcts: [40, 40, 20] },
]

const pctTekst = (p: number) => `${String(Math.round(p * 100) / 100).replace('.', ',')}%`

/**
 * Splitst een volledige factuur in termijnfacturen. Per termijn één regel per btw-tarief;
 * afrondingsverschillen gaan naar de laatste termijn, zodat de som precies gelijk is aan het geheel.
 */
export function maakTermijnen(basis: Factuur, pcts: number[], nummers: string[], uid: () => string): Factuur[] {
  if (!geldigeTermijnen(pcts) || nummers.length !== pcts.length) throw new Error('Ongeldige termijnen')
  if (pcts.length === 1) return [{ ...basis, nummer: nummers[0] }]
  const tarieven = ([21, 9] as BtwTarief[]).filter((t) => basis.regels.some((r) => r.btw === t))
  const totaal = Object.fromEntries(tarieven.map((t) => [t, cent(basis.regels.filter((r) => r.btw === t).reduce((s, r) => s + r.excl, 0))])) as Record<BtwTarief, number>
  const gehad = Object.fromEntries(tarieven.map((t) => [t, 0])) as Record<BtwTarief, number>
  return pcts.map((p, i) => {
    const laatste = i === pcts.length - 1
    const regels: FactuurRegel[] = tarieven.map((t) => {
      const excl = laatste ? cent(totaal[t] - gehad[t]) : cent((totaal[t] * p) / 100)
      gehad[t] = cent(gehad[t] + excl)
      return {
        id: uid(),
        soort: 'materiaal' as const,
        omschrijving: `Termijn ${i + 1} van ${pcts.length} (${pctTekst(p)}) – offerte ${basis.offerteNummer}${tarieven.length > 1 ? ` · ${t}% btw` : ''}`,
        detail: `${pctTekst(p)} van € ${totaal[t].toFixed(2).replace('.', ',')} excl. btw`,
        excl,
        btw: t,
      }
    })
    return { ...basis, id: i === 0 ? basis.id : uid(), nummer: nummers[i], regels, notitie: `Termijn ${i + 1} van ${pcts.length} van offerte ${basis.offerteNummer}.` }
  })
}


/** Leverdatum van een factuur (valt terug op de factuurdatum). */
export const leverdatumVan = (f: Pick<Factuur, 'leverdatum' | 'datum'>): string => f.leverdatum || f.datum

/** Uiterlijke uitreikdatum volgens de Belastingdienst: de 15e van de maand na de levering. */
export function uitreikDeadline(leverdatum: string): string {
  const d = isoDatum(leverdatum)
  const jaar = d.getUTCMonth() === 11 ? d.getUTCFullYear() + 1 : d.getUTCFullYear()
  const maand = (d.getUTCMonth() + 1) % 12
  return `${jaar}-${String(maand + 1).padStart(2, '0')}-15`
}

export interface ControlePunt {
  id: string
  /** 'verplicht' = wettelijk vereist op een factuur; 'advies' = handig, maar niet verplicht */
  soort: 'verplicht' | 'advies'
  tekst: string
  /** waar je het oplost */
  waar: 'bedrijf' | 'klant' | 'factuur'
}

/**
 * Controleert een factuur op de gegevens die de Belastingdienst vraagt (zie belastingdienst.nl → factuureisen).
 * Verandert nooit iets; de aannemer beslist zelf. Pure functie.
 */
export function factuurControle(f: Factuur, vandaagIso: string): ControlePunt[] {
  const b = f.bedrijf
  const p: ControlePunt[] = []
  const mist = (id: string, soort: ControlePunt['soort'], waar: ControlePunt['waar'], tekst: string) => p.push({ id, soort, waar, tekst })
  if (!b.naam?.trim()) mist('naam', 'verplicht', 'bedrijf', 'Je bedrijfsnaam ontbreekt.')
  if (!b.adres?.trim()) mist('adres', 'verplicht', 'bedrijf', 'Je volledige adres ontbreekt (een postbus is niet genoeg).')
  if (!b.btw?.trim()) mist('btw', 'verplicht', 'bedrijf', 'Je btw-id ontbreekt (NL…B01). Gebruik je de kleineondernemersregeling (KOR)? Dan hoeft dit niet.')
  else if (!btwGeldig(b.btw)) mist('btw-fmt', 'verplicht', 'bedrijf', 'Je btw-id heeft niet het formaat NL123456789B01. Het omzetbelastingnummer van de Belastingdienst is niet hetzelfde.')
  if (!b.kvk?.trim()) mist('kvk', 'verplicht', 'bedrijf', 'Je KvK-nummer ontbreekt. Sta je ingeschreven bij de KvK, dan hoort het op je factuur.')
  else if (!kvkGeldig(b.kvk)) mist('kvk-fmt', 'verplicht', 'bedrijf', 'Een KvK-nummer heeft 8 cijfers.')
  if (!b.iban?.trim()) mist('iban', 'advies', 'bedrijf', 'Zonder IBAN weet je klant niet waar hij naartoe moet betalen.')
  else if (!ibanGeldig(b.iban)) mist('iban-fmt', 'advies', 'bedrijf', 'Dit IBAN lijkt niet te kloppen. Controleer het.')
  if (!f.klant.trim()) mist('klant', 'verplicht', 'klant', 'De naam van je klant ontbreekt.')
  if (!f.adres.trim()) mist('klant-adres', 'verplicht', 'klant', 'Het adres van je klant ontbreekt.')
  if (f.btwVerlegd) {
    if (!f.klantBtw?.trim()) mist('klant-btw', 'verplicht', 'factuur', 'Bij btw verlegd moet het btw-id van je opdrachtgever op de factuur staan.')
    else if (!btwGeldig(f.klantBtw)) mist('klant-btw-fmt', 'verplicht', 'factuur', 'Het btw-id van je opdrachtgever heeft niet het formaat NL123456789B01.')
  }
  if (f.status === 'concept' && !f.creditVan) {
    const dl = uitreikDeadline(leverdatumVan(f))
    if (vandaagIso > dl) mist('uitreik', 'advies', 'factuur', 'Let op: een factuur moet uiterlijk op de 15e van de maand na de levering zijn uitgereikt. Controleer de leverdatum.')
  }
  return p
}

/** Maakt een creditfactuur die een verzonden factuur volledig terugdraait (bedragen negatief, zelfde btw-tarieven). */
export function maakCreditfactuur(f: Factuur, o: { id: string; nummer: string; datum: string; uid: () => string; nu: number }): Factuur {
  return {
    ...f,
    id: o.id,
    nummer: o.nummer,
    datum: o.datum,
    leverdatum: leverdatumVan(f),
    vervaldatum: o.datum,
    status: 'concept',
    verzondenOp: undefined,
    betaaldOp: undefined,
    creditVan: f.nummer,
    regels: f.regels.map((r) => ({ ...r, id: o.uid(), excl: cent(-r.excl), detail: r.detail })),
    notitie: `Creditfactuur bij factuur ${f.nummer} van ${datumNl(f.datum)}.`,
    aangemaakt: o.nu,
  }
}

const ISO = /^\d{4}-\d{2}-\d{2}$/
/** Kwartaal (1-4) van een datum, bijv. '2026-11-03' → { jaar: 2026, kwartaal: 4 }. */
export function kwartaalVan(iso: string): { jaar: number; kwartaal: number } {
  const [j, m] = iso.split('-').map(Number)
  return { jaar: j, kwartaal: Math.floor((m - 1) / 3) + 1 }
}

export interface KwartaalOverzicht {
  sleutel: string
  jaar: number
  kwartaal: number
  aantal: number
  /** omzet excl. btw per tarief en verlegd */
  omzet21: number
  omzet9: number
  omzetVerlegd: number
  btw21: number
  btw9: number
  /** totaal te betalen btw (21% + 9%) */
  btwTotaal: number
  totaalIncl: number
}

/**
 * Btw-overzicht per kwartaal op factuurdatum, zonder concepten. Hulpmiddel voor je aangifte (rubriek 1a, 1b en 1e);
 * een creditfactuur telt negatief mee. Geen boekhouding: controleer met je boekhouder.
 */
export function kwartaalOverzicht(facturen: Factuur[]): KwartaalOverzicht[] {
  const kaart = new Map<string, KwartaalOverzicht>()
  for (const f of facturen) {
    if (f.status === 'concept' || !ISO.test(f.datum)) continue
    const { jaar, kwartaal } = kwartaalVan(f.datum)
    const sleutel = `${jaar}-K${kwartaal}`
    const k = kaart.get(sleutel) ?? { sleutel, jaar, kwartaal, aantal: 0, omzet21: 0, omzet9: 0, omzetVerlegd: 0, btw21: 0, btw9: 0, btwTotaal: 0, totaalIncl: 0 }
    const o = factuurBtw(f)
    k.aantal++
    for (const t of o.perTarief) {
      if (f.btwVerlegd) k.omzetVerlegd += t.grondslag
      else if (t.tarief === 21) { k.omzet21 += t.grondslag; k.btw21 += t.btw }
      else { k.omzet9 += t.grondslag; k.btw9 += t.btw }
    }
    k.totaalIncl += o.totaalIncl
    kaart.set(sleutel, k)
  }
  return [...kaart.values()]
    .map((k) => ({ ...k, omzet21: cent(k.omzet21), omzet9: cent(k.omzet9), omzetVerlegd: cent(k.omzetVerlegd), btw21: cent(k.btw21), btw9: cent(k.btw9), btwTotaal: cent(k.btw21 + k.btw9), totaalIncl: cent(k.totaalIncl) }))
    .sort((a, b) => b.sleutel.localeCompare(a.sleutel))
}

const csvCel = (w: string | number) => {
  const t = typeof w === 'number' ? String(w).replace('.', ',') : w
  return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
}
const bedragCsv = (n: number) => n.toFixed(2).replace('.', ',')

/**
 * CSV voor je boekhouder of om in Moneybird/e-Boekhouden/Excel te openen: één regel per factuur, `;`-gescheiden, decimale komma.
 * Concepten worden niet meegenomen.
 */
export function facturenCsv(facturen: Factuur[]): string {
  const kop = ['Factuurnummer', 'Factuurdatum', 'Leverdatum', 'Vervaldatum', 'Status', 'Klant', 'Klant btw-id', 'Project', 'Omzet 21% excl.', 'Btw 21%', 'Omzet 9% excl.', 'Btw 9%', 'Btw verlegd', 'Totaal excl.', 'Totaal incl.', 'Betaald op', 'Creditfactuur van']
  const rijen = [...facturen]
    .filter((f) => f.status !== 'concept')
    .sort((a, b) => a.datum.localeCompare(b.datum) || a.nummer.localeCompare(b.nummer))
    .map((f) => {
      const o = factuurBtw(f)
      const per = (t: BtwTarief) => o.perTarief.find((x) => x.tarief === t)
      const normaal = (t: BtwTarief) => (f.btwVerlegd ? 0 : (per(t)?.grondslag ?? 0))
      return [
        f.nummer, f.datum, leverdatumVan(f), f.vervaldatum, STATUS_LABEL[f.status], f.klant, f.klantBtw ?? '', f.project,
        bedragCsv(normaal(21)), bedragCsv(f.btwVerlegd ? 0 : (per(21)?.btw ?? 0)), bedragCsv(normaal(9)), bedragCsv(f.btwVerlegd ? 0 : (per(9)?.btw ?? 0)),
        f.btwVerlegd ? 'ja' : 'nee', bedragCsv(o.totaalExcl), bedragCsv(o.totaalIncl), f.betaaldOp ?? '', f.creditVan ?? '',
      ].map(csvCel).join(';')
    })
  return `\uFEFF${[kop.join(';'), ...rijen].join('\r\n')}\r\n`
}
