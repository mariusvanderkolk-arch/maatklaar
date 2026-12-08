import { describe, expect, it } from 'vitest'
import { normaliseerProject, nieuwProject } from './defaults'
import { berekenOppervlakken } from './calc'
import { codeerOfferte, decodeerOfferte, type OfferteData } from './offerte'
import { leesCompactPlan, planOpOfferte, planUitCompact, planVoorOfferte } from './planOfferte'
import { leesPosities, maakIndeling, opRaster, sleepNaarPositie, vormCorrectie, wandLengte, type PlanScope, type Posities } from './plattegrondIndeling'
import { kopieerProject } from './projectKopie'
import { wandStukken } from './wandAanzicht'
import type { Afmetingen, Opening, Project, ProjectType } from './types'

const deur = (id = 'd1'): Opening => ({ id, type: 'deur', breedte: 0.83, hoogte: 2.11, vanafVloer: 0 })
const raam = (id = 'r1'): Opening => ({ id, type: 'raam', breedte: 0.6, hoogte: 0.8, vanafVloer: 1.4 })
const afm = (type: ProjectType, over: Partial<Afmetingen>): Afmetingen => ({ ...nieuwProject({ type }).afmetingen, ...over })
const ind = (type: ProjectType, scope: PlanScope, over: Partial<Afmetingen>, posities?: Posities) => maakIndeling({ type, scope, afmetingen: afm(type, over), posities })
const BAD: PlanScope = { inloopdouche: true, toilet: true, wastafelmeubel: true }

describe('slepen: vastklikken op wand en raster', () => {
  it('kiest de dichtstbijzijnde wand en rondt af op 5 cm', () => {
    expect(sleepNaarPositie('item', { x: 1.23, y: 0.1 }, { breedte: 0.38 }, 3, 2)).toEqual({ w: 'boven', p: 1.25 })
    expect(sleepNaarPositie('item', { x: 2.9, y: 1.02 }, { breedte: 0.38 }, 3, 2)).toEqual({ w: 'rechts', p: 1 })
    expect(opRaster(0.374)).toBeCloseTo(0.35, 5)
  })
  it('houdt onderdelen binnen de wand en openingen los van de hoek', () => {
    expect(sleepNaarPositie('item', { x: 0.01, y: 0.05 }, { breedte: 0.6 }, 3, 2).p).toBe(0.3)
    const o = sleepNaarPositie('opening', { x: 2.95, y: 1.99 }, { breedte: 0.83 }, 3, 2)
    expect(o.w).toBe('onder')
    expect(o.p! + 0.83).toBeLessThanOrEqual(3 - 0.02 + 1e-9)
  })
  it('zet geen opening in de bestaande gevel van een aanbouw', () => {
    expect(sleepNaarPositie('opening', { x: 1.5, y: 0.01 }, { breedte: 0.83 }, 5, 3.5, { geenBoven: true }).w).not.toBe('boven')
  })
  it('laat de douche tegen een wand vallen als je er dichtbij loslaat', () => {
    expect(sleepNaarPositie('douche', { x: 0.55, y: 0.7 }, { breedte: 0.9, diepte: 1.2 }, 3, 2)).toEqual({ x: 0, y: 0 })
  })
  it('behoudt het scharnier van een deur bij verslepen', () => {
    expect(sleepNaarPositie('opening', { x: 1, y: 1.99 }, { breedte: 0.83 }, 3, 2, { huidig: { s: 'begin' } }).s).toBe('begin')
  })
})

describe('eigen posities in de indeling', () => {
  it('zet toilet, deur en douche op de opgeslagen plek', () => {
    const i = ind('badkamer', BAD, { lengte: 3, breedte: 2.2, openingen: [deur(), raam()] }, {
      toilet: { w: 'boven', p: 1.2 }, 'o:d1': { w: 'links', p: 0.4, s: 'eind' }, douche: { x: 0, y: 1.0 },
    })
    const t = i.items.find((x) => x.soort === 'toilet')!
    expect(t.wand).toBe('boven')
    expect(t.mid).toBeCloseTo(1.2, 5)
    expect(t.versleept).toBe(true)
    expect(i.deuren[0]).toMatchObject({ wand: 'links', start: 0.4, scharnier: 'eind', versleept: true })
    expect(i.douche).toMatchObject({ x: 0, y: 1.0, versleept: true })
  })
  it('negeert posities van onbekende deuren', () => {
    const i = ind('badkamer', BAD, { openingen: [deur()] }, { 'o:weg': { w: 'boven', p: 1 } })
    expect(i.deuren[0].versleept).toBeFalsy()
  })
  it('voorzetwand volgt het toilet; radiator krijgt een vrije wand', () => {
    const i = ind('badkamer', { ...BAD, voorzetwand: true, radiator: true }, { lengte: 2.8, breedte: 2.2, openingen: [deur(), raam()] }, { toilet: { w: 'boven', p: 1.4 } })
    const vz = i.items.find((x) => x.soort === 'voorzetwand')!
    expect(vz.wand).toBe('boven')
    expect(i.items.find((x) => x.soort === 'toilet')!.inspring).toBeCloseTo(0.15, 5)
    const rad = i.items.find((x) => x.soort === 'radiator')!
    expect(rad.mid - rad.breedte / 2).toBeGreaterThanOrEqual(0)
    expect(rad.mid + rad.breedte / 2).toBeLessThanOrEqual(wandLengte(rad.wand, 2.8, 2.2) + 1e-9)
  })
  it('zet bij apparatuur een koelkast in de keuken', () => {
    const i = ind('keuken', { spatwand: true, apparatuur: true }, { lengte: 4.2, breedte: 3.2, spatwand: { lengte: 3.6, hoogte: 0.6 } })
    expect(i.aanrecht?.koelkast).toBeTruthy()
    expect(ind('keuken', { spatwand: true }, { lengte: 4.2, breedte: 3.2, spatwand: { lengte: 3.6, hoogte: 0.6 } }).aanrecht?.koelkast).toBeUndefined()
  })
  it('leesPosities ruimt rommel op en begrenst', () => {
    const veel = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`k${i}`, { w: 'boven', p: i }]))
    expect(Object.keys(leesPosities(veel))).toHaveLength(40)
    expect(leesPosities({ a: { w: 'dak', p: 'x', s: 'midden' }, b: null, c: { x: -5, y: 1e9 } })).toEqual({ c: { x: 0, y: 100 } })
    expect(leesPosities('onzin')).toEqual({})
  })
})

describe('vorm: L en nis', () => {
  it('L-vorm haalt een hoek van de vloer af, omtrek blijft gelijk', () => {
    expect(vormCorrectie({ soort: 'L', hoek: 'rb', a: 1, b: 0.8 }, 3.2, 2.6)).toEqual({ vloer: -0.8, omtrek: 0 })
    const i = ind('badkamer', BAD, { lengte: 3.2, breedte: 2.6, vorm: { soort: 'L', hoek: 'rb', a: 1, b: 0.8 } })
    expect(i.oppervlak).toBeCloseTo(3.2 * 2.6 - 0.8, 5)
    expect(i.omtrekPunten.length).toBe(6)
    // douche schuift in de binnenhoek onder de uitsparing
    expect(i.douche!.y).toBeCloseTo(0.8, 5)
  })
  it('nis telt bij vloer en omtrek', () => {
    const c = vormCorrectie({ soort: 'nis', wand: 'links', a: 0.9, b: 0.5 }, 2.8, 2.2)
    expect(c.vloer).toBeCloseTo(0.45, 5)
    expect(c.omtrek).toBeCloseTo(1.0, 5)
    expect(ind('badkamer', BAD, { lengte: 2.8, breedte: 2.2, vorm: { soort: 'nis', wand: 'links', a: 0.9, b: 0.5 } }).omtrekPunten.length).toBe(8)
  })
  it('ongeldige vorm valt terug op een rechthoek', () => {
    expect(vormCorrectie({ soort: 'L', hoek: 'rb', a: 5, b: 0.5 }, 3, 2)).toEqual({ vloer: 0, omtrek: 0 })
    expect(vormCorrectie(undefined, 3, 2)).toEqual({ vloer: 0, omtrek: 0 })
  })
  it('berekening rekent met de vorm, maar niet bij stucwerk', () => {
    const v = { soort: 'L' as const, hoek: 'lo' as const, a: 2, b: 1.5 }
    expect(berekenOppervlakken(afm('vloer', { lengte: 6, breedte: 4.5, vorm: v }), {}, 'vloer').vloer).toBeCloseTo(27 - 3, 5)
    const n = { soort: 'nis' as const, wand: 'boven' as const, a: 1, b: 0.6 }
    const o = berekenOppervlakken(afm('badkamer', { lengte: 3, breedte: 2, vorm: n, openingen: [] }), {}, 'badkamer')
    expect(o.vloer).toBeCloseTo(6.6, 5)
    expect(o.omtrek).toBeCloseTo(11.2, 5)
    expect(berekenOppervlakken(afm('stucwerk', { lengte: 3, breedte: 2, vorm: n }), {}, 'stucwerk').vloer).toBeCloseTo(6, 5)
  })
})

describe('wandaanzichten', () => {
  it('toont tegelhoogte, deur en douche op de juiste wand (gezien vanuit de ruimte)', () => {
    const a = afm('badkamer', { lengte: 3, breedte: 2, hoogte: 2.6, tegelhoogte: 2.1, openingen: [deur()] })
    const i = maakIndeling({ type: 'badkamer', scope: { ...BAD, wandtegels: true }, afmetingen: a, posities: { 'o:d1': { w: 'onder', p: 0.2 } } })
    const onder = wandStukken(i, 'onder', a, { ...BAD, wandtegels: true }, 'badkamer')
    expect(onder.tegelhoogte).toBe(2.1)
    const d = onder.stukken.find((s) => s.soort === 'deur')!
    // onder: gespiegeld, deur op 0,2 m van de linkerhoek in plan = rechts in het aanzicht
    expect(d.e1).toBeCloseTo(3 - 0.2, 5)
    expect(d.h1).toBeCloseTo(2.11, 5)
    expect(wandStukken(i, 'boven', a, BAD, 'badkamer').stukken.some((s) => s.soort === 'douche')).toBe(true)
  })
  it('keuken: kasten met spatwand erboven en een koelkast', () => {
    const a = afm('keuken', { lengte: 4.2, breedte: 3.2, hoogte: 2.6, spatwand: { lengte: 3.6, hoogte: 0.6 } })
    const s: PlanScope = { spatwand: true, apparatuur: true }
    const st = wandStukken(maakIndeling({ type: 'keuken', scope: s, afmetingen: a }), 'boven', a, s, 'keuken').stukken
    const sw = st.find((x) => x.soort === 'spatwand')!
    expect(sw.h0).toBeCloseTo(0.9, 5)
    expect(sw.h1).toBeCloseTo(1.5, 5)
    expect(st.some((x) => x.soort === 'koelkast')).toBe(true)
  })
})

const project = (over: Partial<Project> = {}): Project => {
  const p = nieuwProject({ type: 'badkamer' })
  return { ...p, scope: { ...p.scope, inloopdouche: true, toilet: true, wastafelmeubel: true }, afmetingen: { ...p.afmetingen, openingen: [deur(), raam()] }, ...over }
}
const offerte = (pl?: OfferteData['pl']): OfferteData => ({
  v: 1, nr: 'T-1', datum: '2026-12-08', geldigTot: '2027-01-07', bedrijf: {}, klant: '', adres: '', project: 'Test', ruimte: '', maten: '', werk: [], opp: [],
  mat: [], matTotaal: 0, arb: [], tarief: 0, arbTotaal: 0, totaal: 0, notities: '', betaaltermijn: '', prijsTekst: '', ...(pl ? { pl } : {}),
})

describe('plattegrond op de offerte en in de klantlink', () => {
  it('neemt maten, indeling en eigen posities mee en leest ze terug', () => {
    const p = project({ plattegrond: { pos: { toilet: { w: 'boven', p: 1 }, 'o:d1': { w: 'links', p: 0.3, s: 'eind' } } } })
    const pl = planVoorOfferte(p)!
    expect(pl.p?.toilet).toEqual({ w: 'boven', p: 1 })
    const terug = decodeerOfferte(codeerOfferte(offerte(pl))).pl!
    expect(terug).toEqual(pl)
    const d = planUitCompact(terug)
    expect(d.afmetingen.openingen.map((o) => o.id)).toEqual(['d1', 'r1'])
    expect(d.scope.toilet).toBe(true)
    const i = maakIndeling({ type: d.type, scope: d.scope, afmetingen: d.afmetingen, posities: d.posities })
    expect(i.deuren[0]).toMatchObject({ wand: 'links', scharnier: 'eind' })
  })
  it('kan uit, en laat al gedeelde tekenlinks ongemoeid', () => {
    expect(planVoorOfferte(project({ plattegrond: { uitOfferte: true } }))).toBeUndefined()
    const gedeeld = project({ offerte: { teken: { token: 'x' } } as unknown as Project['offerte'] })
    expect(planOpOfferte(gedeeld)).toBe(false)
    expect(planOpOfferte({ ...gedeeld, plattegrond: { uitOfferte: false } })).toBe(true)
    expect(planOpOfferte(project({ type: 'stucwerk' }))).toBe(false)
  })
  it('weigert of begrenst gemanipuleerde plattegronddata', () => {
    expect(leesCompactPlan({ t: 'kasteel', a: [3, 2, 2.6, 2] })).toBeUndefined()
    expect(leesCompactPlan({ t: 'badkamer', a: [0, 2, 2.6, 2] })).toBeUndefined()
    const c = leesCompactPlan({ t: 'badkamer', a: [3, 2, 2.6, 2], o: Array.from({ length: 50 }, () => [1, 99, 2, 0, 'x'.repeat(100)]), s: -4, v: { soort: 'L', hoek: 'zz', a: 1, b: 1 }, p: { toilet: { w: 'boven', p: 1 } } })!
    expect(c.o).toHaveLength(12)
    expect(c.o[0][1]).toBe(20)
    expect(c.o[0][4]).toHaveLength(24)
    expect(c.s).toBe(0)
    expect(c.v).toEqual({ soort: 'L', a: 1, b: 1 })
    // ongeldige pl in een link: offerte blijft leesbaar, zonder plattegrond
    expect(decodeerOfferte(codeerOfferte({ ...offerte(), pl: { t: 'x' } as never })).pl).toBeUndefined()
  })
})

describe('projectdata', () => {
  it('kopie neemt eigen posities mee naar de nieuwe deur-ids', () => {
    const bron = project({ plattegrond: { pos: { 'o:d1': { w: 'links', p: 0.3 }, toilet: { w: 'boven', p: 1 } } }, afmetingen: { ...project().afmetingen, vorm: { soort: 'L', hoek: 'rb', a: 1, b: 0.8 } } })
    const k = kopieerProject(bron)
    const nieuweId = k.afmetingen.openingen[0].id
    expect(nieuweId).not.toBe('d1')
    expect(k.plattegrond?.pos).toEqual({ [`o:${nieuweId}`]: { w: 'links', p: 0.3 }, toilet: { w: 'boven', p: 1 } })
    expect(k.afmetingen.vorm).toEqual({ soort: 'L', hoek: 'rb', a: 1, b: 0.8 })
  })
  it('normaliseren ruimt de plattegrond-instelling op', () => {
    const p = normaliseerProject({ ...project(), plattegrond: { pos: { toilet: { w: 'xx', p: 'y' } }, uitOfferte: false } } as never)
    expect(p.plattegrond).toEqual({ pos: {}, uitOfferte: false })
    expect(normaliseerProject({ id: 'a', type: 'badkamer' }).plattegrond).toBeUndefined()
  })
})

describe('L-vorm en slepen', () => {
  it('houdt een versleept onderdeel op één recht stuk wand', async () => {
    const { wandSegment, overlappingen } = await import('./plattegrondIndeling')
    const v = { soort: 'L' as const, hoek: 'rb' as const, a: 1, b: 0.8 }
    const i = ind('badkamer', { ...BAD, voorzetwand: true }, { lengte: 3.2, breedte: 2.6, vorm: v }, { toilet: { w: 'boven', p: 2.3 } })
    expect(wandSegment(i.vorm, 'boven', 2.3, 3.2)).toEqual([2.2, 3.2])
    expect(wandSegment(i.vorm, 'boven', 1, 3.2)).toEqual([0, 2.2])
    const vz = i.items.find((x) => x.soort === 'voorzetwand')!
    expect(vz.mid - vz.breedte / 2).toBeGreaterThanOrEqual(2.2 - 1e-9)
    expect(i.items.find((x) => x.soort === 'toilet')!.inspring).toBeCloseTo(0.8 + 0.15, 5)
    // douche in het weggelaten stuk schuift eronder
    const j = ind('badkamer', BAD, { lengte: 3.2, breedte: 2.6, vorm: v }, { douche: { x: 2.3, y: 0 } })
    expect(j.douche!.y).toBeCloseTo(0.8, 5)
    expect(overlappingen(ind('badkamer', BAD, { lengte: 3, breedte: 2.2 }, { toilet: { w: 'rechts', p: 0.5 } })).some((p) => p.includes('douche'))).toBe(true)
  })
})
