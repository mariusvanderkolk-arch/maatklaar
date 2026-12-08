import { track } from './analytics'
/** Opslag van facturen (lokaal) en het aanmaken van een factuur met een nieuw nummer. */
import { maakLokaleStore } from './lokaal'
import { bedrijfStore } from './bedrijf'
import { uid } from './defaults'
import { maakCreditfactuur, maakFactuur, maakTermijnen, normaliseerFactuur, volgendFactuurnummer, type Factuur, type FactuurRegel } from './factuur'
import type { OfferteData } from './offerte'
import { vandaag } from './planning'
import { sleutel } from './modus'

export const factuurStore = maakLokaleStore<Factuur[]>(sleutel('facturen:v1'), () => [], (ruw) =>
  Array.isArray(ruw) ? ruw.map(normaliseerFactuur).filter((f): f is Factuur => f != null) : [],
)
export const useFacturen = () => factuurStore.use()

/**
 * Maakt in één keer een conceptfactuur van een offerte, of meerdere termijnfacturen (bijv. 30/60/10%).
 * Nummers lopen door in de gewone factuurnummering. Geeft de eerste factuur terug (of null bij opslagfout).
 */
/** extra: regels (bijv. goedgekeurd meer-/minderwerk) die op de laatste (eind)factuur komen. */
export function factuurVanOfferte(d: OfferteData, projectId: string, termijnen: number[] = [100], extra: FactuurRegel[] = [], leverdatum?: string): Factuur | null {
  const b = bedrijfStore.get()
  const datum = vandaag()
  const jaar = Number(datum.slice(0, 4))
  const prefix = b.factuurPrefix || 'F-'
  const bestaand = factuurStore.get().map((f) => f.nummer)
  const nummers: string[] = []
  let teller = b.factuurVolgnummer
  for (let i = 0; i < termijnen.length; i++) {
    const r = volgendFactuurnummer(prefix, teller, [...bestaand, ...nummers], jaar)
    nummers.push(r.nummer)
    teller = r.volgendeTeller
  }
  const basis = maakFactuur(d, { id: uid(), nummer: nummers[0], projectId, datum, betaalDagen: b.betaalDagen || 14, nu: Date.now(), uid })
  const lijst = maakTermijnen(basis, termijnen, nummers, uid).map((f) => (leverdatum && /^\d{4}-\d{2}-\d{2}$/.test(leverdatum) ? { ...f, leverdatum } : f))
  if (extra.length) {
    const l = lijst.length - 1
    lijst[l] = { ...lijst[l], regels: [...lijst[l].regels, ...extra], notitie: `${lijst[l].notitie}${lijst[l].notitie ? ' ' : ''}Inclusief goedgekeurd meer-/minderwerk.` }
  }
  if (!factuurStore.set([...lijst, ...factuurStore.get()])) return null
  bedrijfStore.set({ ...bedrijfStore.get(), factuurVolgnummer: teller })
  track('factuur_created', { detail: termijnen.length > 1 ? `termijnen_${termijnen.length}` : undefined })
  return lijst[0]
}

export const werkFactuurBij = (id: string, wijzig: (f: Factuur) => Factuur) => factuurStore.update((l) => l.map((f) => (f.id === id ? wijzig(f) : f)))

/**
 * Maakt een creditfactuur (concept) bij een verzonden factuur. Gebruikt dezelfde doorlopende nummering,
 * zodat er geen gaten of dubbele nummers ontstaan. Null bij een opslagfout.
 */
export function creditfactuurVan(f: Factuur): Factuur | null {
  const b = bedrijfStore.get()
  const datum = vandaag()
  const r = volgendFactuurnummer(b.factuurPrefix || 'F-', b.factuurVolgnummer, factuurStore.get().map((x) => x.nummer), Number(datum.slice(0, 4)))
  const credit = maakCreditfactuur(f, { id: uid(), nummer: r.nummer, datum, uid, nu: Date.now() })
  if (!factuurStore.set([credit, ...factuurStore.get()])) return null
  bedrijfStore.set({ ...bedrijfStore.get(), factuurVolgnummer: r.volgendeTeller })
  track('factuur_created')
  return credit
}

/** Zet de bedrijfsgegevens van een conceptfactuur weer gelijk aan je Instellingen (bijv. na het invullen van je KvK-nummer). */
export function bedrijfsgegevensBijwerken(id: string): boolean {
  const b = bedrijfStore.get()
  const gegevens = Object.fromEntries((['naam', 'contactpersoon', 'telefoon', 'email', 'adres', 'website', 'kvk', 'btw', 'iban'] as const).map((k) => [k, b[k].trim()]).filter(([, v]) => v))
  return werkFactuurBij(id, (f) => (f.status === 'concept' ? { ...f, bedrijf: gegevens } : f))
}
