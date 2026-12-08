/**
 * Overzicht over al je projecten: omzet, ontvangen betalingen, openstaand en een geschatte marge per maand.
 * Rekent alleen met wat er al in de app staat (facturen en de margeberekening van de projecten); er wordt niets verstuurd.
 */
import { effectieveStatus, factuurBtw, type Factuur } from './factuur'
import { margeOverzicht, margeRegels } from './marge'
import type { Project } from './types'
import type { berekenAlles } from './useCalc'

const cent = (n: number) => Math.round(n * 100) / 100

/** Marge en verkoopwaarde van een project, excl. btw (de basis voor de marge-schatting). */
export interface ProjectCijfers {
  /** marge op materiaal + arbeid, excl. btw */
  verdiensten: number
  /** verkoopwaarde (materiaal + arbeid), excl. btw */
  omzet: number
}

export function projectCijfers(p: Project, b: Pick<ReturnType<typeof berekenAlles>, 'inkoop' | 'arbeidKosten'>): ProjectCijfers {
  const arbeid = (p.offerte?.metArbeid ?? true) ? b.arbeidKosten : 0
  const o = margeOverzicht(margeRegels(p, b.inkoop.regels), arbeid)
  return { verdiensten: o.exBtw.verdiensten, omzet: cent(o.exBtw.verkoop + arbeid / 1.21) }
}

export interface MaandRij {
  /** 'YYYY-MM' */
  maand: string
  /** gefactureerd (verzonden en betaald, minus creditnota's), excl. btw */
  omzet: number
  /** ontvangen betalingen in deze maand, incl. btw */
  ontvangen: number
  /** verzonden en nog niet betaald, incl. btw (facturen van deze maand) */
  open: number
  /** daarvan over de vervaldatum */
  teLaat: number
  aantal: number
  /** geschatte marge van het gefactureerde werk, excl. btw */
  marge: number
}

export interface Overzicht {
  maanden: MaandRij[]
  /** openstaand en te laat nu, ongeacht de maand (incl. btw) */
  open: number
  teLaat: number
  aantalTeLaat: number
  /** openstaand per klant (incl. btw), hoogste eerst */
  openPerKlant: { klant: string; bedrag: number; teLaat: number }[]
}

/** Aandeel (0 tot 1) van de projectomzet dat al gefactureerd is; meer dan de offerte telt niet extra mee. */
export const margeAandeel = (gefactureerd: number, c: ProjectCijfers | undefined): number => (c && c.omzet > 0 ? Math.max(0, Math.min(1, gefactureerd / c.omzet)) : 0)

export function maakOverzicht(facturen: Factuur[], cijfers: Map<string, ProjectCijfers>, vandaagIso: string): Overzicht {
  const rijen = new Map<string, MaandRij>()
  const rij = (maand: string) => {
    let r = rijen.get(maand)
    if (!r) rijen.set(maand, (r = { maand, omzet: 0, ontvangen: 0, open: 0, teLaat: 0, aantal: 0, marge: 0 }))
    return r
  }
  let open = 0
  let teLaat = 0
  let aantalTeLaat = 0
  const perKlant = new Map<string, { klant: string; bedrag: number; teLaat: number }>()
  // marge loopt mee met het gefactureerde deel van het project (op volgorde van factuurdatum), nooit meer dan de volledige marge
  const gefactureerd = new Map<string, number>()
  const volgorde = [...facturen].sort((a, b) => a.datum.localeCompare(b.datum) || a.nummer.localeCompare(b.nummer))
  for (const f of volgorde) {
    if (f.status === 'concept') continue
    const b = factuurBtw(f)
    const r = rij(f.datum.slice(0, 7))
    r.omzet += b.totaalExcl
    r.aantal++
    const c = cijfers.get(f.projectId)
    const voor = gefactureerd.get(f.projectId) ?? 0
    gefactureerd.set(f.projectId, voor + b.totaalExcl)
    if (c) r.marge += (margeAandeel(voor + b.totaalExcl, c) - margeAandeel(voor, c)) * c.verdiensten
    const s = effectieveStatus(f, vandaagIso)
    if (s === 'betaald') rij((f.betaaldOp || f.datum).slice(0, 7)).ontvangen += b.totaalIncl
    else {
      r.open += b.totaalIncl
      open += b.totaalIncl
      const naam = f.klant.trim() || 'Geen klant'
      const k = perKlant.get(naam.toLowerCase()) ?? { klant: naam, bedrag: 0, teLaat: 0 }
      k.bedrag += b.totaalIncl
      if (s === 'te-laat') {
        r.teLaat += b.totaalIncl
        teLaat += b.totaalIncl
        aantalTeLaat++
        k.teLaat += b.totaalIncl
      }
      perKlant.set(naam.toLowerCase(), k)
    }
  }
  const maanden = [...rijen.values()]
    .map((r) => ({ ...r, omzet: cent(r.omzet), ontvangen: cent(r.ontvangen), open: cent(r.open), teLaat: cent(r.teLaat), marge: cent(r.marge) }))
    .sort((a, b) => b.maand.localeCompare(a.maand))
  return {
    maanden,
    open: cent(open),
    teLaat: cent(teLaat),
    aantalTeLaat,
    openPerKlant: [...perKlant.values()].map((k) => ({ ...k, bedrag: cent(k.bedrag), teLaat: cent(k.teLaat) })).sort((a, b) => b.bedrag - a.bedrag),
  }
}

/** Totalen van een reeks maanden (bijvoorbeeld één jaar). */
export function somMaanden(rijen: MaandRij[]) {
  const t = { omzet: 0, ontvangen: 0, marge: 0, aantal: 0 }
  for (const r of rijen) {
    t.omzet += r.omzet
    t.ontvangen += r.ontvangen
    t.marge += r.marge
    t.aantal += r.aantal
  }
  return { omzet: cent(t.omzet), ontvangen: cent(t.ontvangen), marge: cent(t.marge), aantal: t.aantal }
}

const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']
export const maandNaam = (maand: string): string => {
  const [j, m] = maand.split('-').map(Number)
  return `${MAANDEN[(m || 1) - 1] ?? maand} ${j}`
}
