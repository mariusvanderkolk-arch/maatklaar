/**
 * Prijsgeheugen: Maatklaar onthoudt hoe vaak een eigen prijs/artikel is gebruikt,
 * zodat vaak gebruikte prijzen bovenaan staan bij het toevoegen van een regel.
 * Alleen lokaal op dit apparaat (bestaande opslag), geen nieuwe database.
 * Prijzen blijven van de vakman en zijn altijd te downloaden (CSV/JSON in Instellingen).
 */
import { useSyncExternalStore } from 'react'
import { sleutel } from './modus'
import { opslag } from './veiligeOpslag'
import type { ExtraArtikel, Project, ProjectType } from './types'

export interface Gebruik {
  /** hoe vaak toegevoegd aan een project */
  aantal: number
  /** ISO-tijdstip van laatste gebruik */
  laatst: string
}

export interface PrijsGeheugen {
  gebruik: Record<string, Gebruik>
}

export const leegGeheugen = (): PrijsGeheugen => ({ gebruik: {} })

export function normaliseerGeheugen(ruw: unknown): PrijsGeheugen {
  if (!ruw || typeof ruw !== 'object' || Array.isArray(ruw)) return leegGeheugen()
  const g = (ruw as { gebruik?: unknown }).gebruik
  if (!g || typeof g !== 'object' || Array.isArray(g)) return leegGeheugen()
  const gebruik: Record<string, Gebruik> = {}
  for (const [id, v] of Object.entries(g as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue
    const aantal = (v as Gebruik).aantal
    if (typeof aantal !== 'number' || !Number.isFinite(aantal) || aantal < 1) continue
    const laatst = (v as Gebruik).laatst
    gebruik[id] = { aantal: Math.floor(aantal), laatst: typeof laatst === 'string' && !Number.isNaN(Date.parse(laatst)) ? laatst : new Date(0).toISOString() }
  }
  return { gebruik }
}

/** Telt één gebruik van een artikel/prijs (immutabel). */
export function telGebruik(g: PrijsGeheugen, id: string, nu: Date = new Date()): PrijsGeheugen {
  if (!id) return g
  const bestaand = g.gebruik[id]
  return { gebruik: { ...g.gebruik, [id]: { aantal: (bestaand?.aantal ?? 0) + 1, laatst: nu.toISOString() } } }
}

export const gebruikAantal = (g: PrijsGeheugen, id: string): number => g.gebruik[id]?.aantal ?? 0

/** Ids van vaak gebruikte artikelen, meest gebruikt eerst; bij gelijkspel laatst gebruikt eerst. */
export function vaakGebruiktIds(g: PrijsGeheugen, max = 5): string[] {
  return Object.entries(g.gebruik)
    .filter(([, v]) => v.aantal >= 2)
    .sort((a, b) => b[1].aantal - a[1].aantal || b[1].laatst.localeCompare(a[1].laatst))
    .slice(0, max)
    .map(([id]) => id)
}

/**
 * Eenmalige start: tel de handmatig toegevoegde artikelen in bestaande projecten,
 * zodat "vaak gebruikt" ook voor bestaande gebruikers meteen klopt.
 */
export function zaaiUitProjecten(projecten: unknown): PrijsGeheugen {
  let g = leegGeheugen()
  if (!Array.isArray(projecten)) return g
  for (const p of projecten as { voorbeeld?: unknown; extraArtikelen?: unknown; updatedAt?: unknown }[]) {
    if (!p || p.voorbeeld === true || !Array.isArray(p.extraArtikelen)) continue
    const wanneer = typeof p.updatedAt === 'number' && Number.isFinite(p.updatedAt) ? new Date(p.updatedAt) : new Date(0)
    for (const a of p.extraArtikelen as { id?: unknown }[]) if (a && typeof a.id === 'string') g = telGebruik(g, a.id, wanneer)
  }
  return g
}

// ——— Prijsversheid ————————————————————————————————————————————————

const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']

/** Prijs ouder dan 6 maanden? Zachte hint, nooit blokkeren. */
export function prijsIsOud(bijgewerkt: string | undefined, nu: Date = new Date(), maanden = 6): boolean {
  if (!bijgewerkt) return false
  const t = Date.parse(bijgewerkt)
  if (Number.isNaN(t)) return false
  const grens = new Date(nu)
  grens.setMonth(grens.getMonth() - maanden)
  return t < grens.getTime()
}

/** "Prijs van juni 2026, nog actueel?" */
export function oudePrijsTekst(bijgewerkt: string): string {
  const d = new Date(bijgewerkt)
  if (Number.isNaN(d.getTime())) return 'Oude prijs, nog actueel?'
  return `Prijs van ${MAANDEN[d.getMonth()]} ${d.getFullYear()}, nog actueel?`
}

// ——— Zelfde als vorige ————————————————————————————————————————————

/**
 * Het vorige vergelijkbare project: zelfde type, geen voorbeeld, meest recent bijgewerkt,
 * met werkzaamheden of toegevoegde artikelen om over te nemen.
 */
export function vorigeProject(projecten: Project[], type: ProjectType, eigenId?: string): Project | undefined {
  return projecten
    .filter((p) => p.type === type && !p.voorbeeld && p.id !== eigenId && (Object.values(p.scope).some(Boolean) || (p.extraArtikelen?.length ?? 0) > 0))
    .sort((a, b) => b.updatedAt - a.updatedAt)[0]
}

export interface Overname {
  scope: Project['scope']
  container?: Project['container']
  sanitairDoorKlant?: boolean
  /** toegevoegde artikelen met nieuwe sleutels */
  extraArtikelen: ExtraArtikel[]
  /** marge van het vorige project (ontbreekt = geen) */
  marge?: number
}

/** Wat "Zelfde als vorige" overneemt: werkzaamheden, toegevoegde artikelen en marge. Maten blijven van het nieuwe project. */
export function neemVorigeOver(vorige: Project, maakId: () => string): Overname {
  return {
    scope: { ...vorige.scope },
    ...(vorige.container ? { container: { ...vorige.container } } : {}),
    ...(vorige.sanitairDoorKlant ? { sanitairDoorKlant: true } : {}),
    extraArtikelen: (vorige.extraArtikelen ?? []).map((a) => ({ ...a, sleutel: maakId() })),
    ...(vorige.marge != null && vorige.marge > 0 ? { marge: vorige.marge } : {}),
  }
}

// ——— Opslag ———————————————————————————————————————————————————————

const SLEUTEL = sleutel('prijs-geheugen:v1')
const PROJECTEN_SLEUTEL = sleutel('projecten:v1')

function laad(): PrijsGeheugen {
  try {
    const ruw = opslag.getItem(SLEUTEL)
    if (ruw != null) return normaliseerGeheugen(JSON.parse(ruw))
    // eerste keer: zaaien uit bestaande projecten, daarna telt de app zelf verder
    const projecten = opslag.getItem(PROJECTEN_SLEUTEL)
    const g = zaaiUitProjecten(projecten ? JSON.parse(projecten) : [])
    try {
      opslag.setItem(SLEUTEL, JSON.stringify(g))
    } catch {
      /* alleen deze sessie */
    }
    return g
  } catch {
    return leegGeheugen()
  }
}

let geheugen: PrijsGeheugen = laad()
const luisteraars = new Set<() => void>()

function bewaar(nieuw: PrijsGeheugen) {
  geheugen = nieuw
  try {
    opslag.setItem(SLEUTEL, JSON.stringify(nieuw))
  } catch {
    /* opslag vol: geheugen blijft in deze sessie actief */
  }
  luisteraars.forEach((l) => l())
}

const abonneer = (l: () => void) => {
  luisteraars.add(l)
  return () => luisteraars.delete(l)
}

export const usePrijsGeheugen = () => useSyncExternalStore(abonneer, () => geheugen, () => geheugen)

export const prijsGeheugenStore = {
  alle: () => geheugen,
  abonneer,
  /** Artikel toegevoegd aan een project: één gebruik erbij. */
  telOp(id: string) {
    bewaar(telGebruik(geheugen, id))
  },
  vervang(nieuw: unknown) {
    bewaar(normaliseerGeheugen(nieuw))
  },
}
