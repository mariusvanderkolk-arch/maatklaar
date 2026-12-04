/**
 * "Voorbeeldmaten invullen" op het opmeetscherm: realistische maten van een gemiddelde ruimte, zodat een nieuwe
 * gebruiker meteen een plattegrond en een indicatieve prijs ziet zonder zelf te hoeven meten of typen.
 * Alleen voor ruimtes met lengte/breedte/hoogte (geen aanbouw, stuc- of schilderwerk).
 */
import { standaardAfmetingen, uid } from './defaults'
import { margeOverzicht, margeRegels } from './marge'
import type { berekenAlles } from './useCalc'
import type { Afmetingen, Project, ProjectType, TileSpec } from './types'

export interface VoorbeeldMaten {
  /** korte omschrijving voor in de knop-uitleg, bv. "Gemiddelde badkamer" */
  naam: string
  afmetingen: () => Partial<Afmetingen>
  wandtegel?: TileSpec
  vloertegel?: TileSpec
}

const deur = (breedte = 0.83, hoogte = 2.11) => ({ id: uid(), type: 'deur' as const, breedte, hoogte, vanafVloer: 0 })

export const VOORBEELD_MATEN: Partial<Record<ProjectType, VoorbeeldMaten>> = {
  badkamer: {
    naam: 'Gemiddelde badkamer',
    afmetingen: () => ({
      lengte: 2.4, breedte: 1.8, hoogte: 2.6, tegelhoogte: 2.6,
      openingen: [deur(), { id: uid(), type: 'raam', breedte: 0.6, hoogte: 0.8, vanafVloer: 1.4 }],
      douche: { breedte: 0.9, diepte: 1.2 },
    }),
    wandtegel: { lengte: 60, breedte: 30, m2PerDoos: 1.44, dikte: 9, voeg: 2 },
    vloertegel: { lengte: 60, breedte: 60, m2PerDoos: 1.44, dikte: 10, voeg: 3 },
  },
  toilet: {
    naam: 'Gemiddeld toilet',
    afmetingen: () => ({ lengte: 1.4, breedte: 0.95, hoogte: 2.5, tegelhoogte: 1.2, openingen: [deur(0.73, 2.01)] }),
  },
  keuken: {
    naam: 'Gemiddelde keuken',
    afmetingen: () => ({
      lengte: 4.2, breedte: 3.1, hoogte: 2.6, tegelhoogte: 0.6,
      openingen: [deur(), { id: uid(), type: 'raam', breedte: 1.2, hoogte: 1.2, vanafVloer: 0.9 }],
      spatwand: { lengte: 3.6, hoogte: 0.6 },
    }),
  },
  vloer: {
    naam: 'Gemiddelde woonkamer',
    afmetingen: () => ({ lengte: 6.5, breedte: 4.2, hoogte: 2.6, tegelhoogte: 0, openingen: [deur(0.93, 2.31)] }),
  },
}

export const heeftVoorbeeldMaten = (type: ProjectType | undefined): boolean => !!type && !!VOORBEELD_MATEN[type]

/** Het project met de voorbeeldmaten ingevuld; andere keuzes (werkzaamheden, prijzen, klant) blijven staan. */
export function metVoorbeeldMaten(p: Project): Project {
  const v = VOORBEELD_MATEN[p.type]
  if (!v) return p
  return {
    ...p,
    afmetingen: { ...standaardAfmetingen(p.type), ...p.afmetingen, ...v.afmetingen() },
    ...(v.wandtegel ? { wandtegel: { ...v.wandtegel } } : {}),
    ...(v.vloertegel ? { vloertegel: { ...v.vloertegel } } : {}),
  }
}

const rond = (n: number) => Math.round(n * 1000) / 1000
/** Alleen de getallen vergelijken (ids van deuren/ramen zijn bij elke aanmaak anders). */
const maten = (a: Afmetingen) =>
  JSON.stringify([
    rond(a.lengte), rond(a.breedte), rond(a.hoogte), rond(a.tegelhoogte),
    a.openingen.map((o) => [o.type, rond(o.breedte), rond(o.hoogte), rond(o.vanafVloer)]),
    rond(a.douche.breedte), rond(a.douche.diepte), rond(a.spatwand.lengte), rond(a.spatwand.hoogte),
  ])

/** Zijn de maten precies de voorbeeldmaten van dit ruimtetype? */
export function zijnVoorbeeldMaten(p: Project): boolean {
  const v = VOORBEELD_MATEN[p.type]
  return !!v && maten(p.afmetingen) === maten({ ...standaardAfmetingen(p.type), ...v.afmetingen() })
}

/** Heeft de gebruiker eigen maten ingevuld (iets anders dan de beginwaarden of de voorbeeldmaten)? Dan eerst vragen voor we overschrijven. */
export function heeftEigenMaten(p: Project): boolean {
  return maten(p.afmetingen) !== maten(standaardAfmetingen(p.type)) && !zijnVoorbeeldMaten(p)
}

/** Indicatief totaal (incl. btw, na marge en onvoorzien) zoals het ook op de offerte komt. */
export function indicatieTotaal(p: Project, b: Pick<ReturnType<typeof berekenAlles>, 'inkoop' | 'arbeidKosten'>): number {
  const metArbeid = p.offerte?.metArbeid ?? true
  const arbeid = metArbeid ? Math.round(b.arbeidKosten * 100) / 100 : 0
  const mat = Math.round(margeOverzicht(margeRegels(p, b.inkoop.regels), 0).verkoop * 100) / 100
  const onvPct = Math.max(0, Math.min(50, p.onvoorzien ?? 0))
  const onv = Math.round(((mat + arbeid) * onvPct) / 100 * 100) / 100
  return Math.round((mat + arbeid + onv) * 100) / 100
}
