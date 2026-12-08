/**
 * Indeling van de schematische plattegrond (opmeten-stap, demo, hero, offerte). Puur en in meters, zodat het testbaar is.
 * Oorsprong linksboven van de hoofdrechthoek (L × B), y naar beneden.
 *
 * Zonder eigen posities zet de app deuren, ramen en sanitair op een logische plek (indicatief). De gebruiker kan ze
 * verslepen; die posities staan in `project.plattegrond.pos` (sleutel → wand + plek langs de wand, of x/y voor de douche).
 * Een ruimte kan een L-vorm hebben (een hoek eruit) of een nis (een uitsparing naar buiten in één wand).
 */
import type { Afmetingen, PlanPositie, ProjectType, RuimteVorm, Scope } from './types'

export type Wand = 'boven' | 'rechts' | 'onder' | 'links'
export const WANDEN: Wand[] = ['boven', 'rechts', 'onder', 'links']
export type PlanScope = Partial<Pick<Scope, 'inloopdouche' | 'toilet' | 'wastafelmeubel' | 'fontein' | 'spatwand' | 'legvloer' | 'bad' | 'nis' | 'apparatuur' | 'plinten' | 'radiator' | 'voorzetwand' | 'wandtegels'>>
export type Posities = Record<string, PlanPositie>

export interface Rechthoek { x: number; y: number; w: number; h: number }
export type ItemSoort = 'toilet' | 'wastafel' | 'fontein' | 'bad' | 'radiator' | 'voorzetwand'
/** Vast onderdeel tegen een wand. `mid` = midden langs de wand (m, vanaf de linker- of bovenhoek); `inspring` = afstand tot de wandlijn. */
export interface WandItem { sleutel: string; soort: ItemSoort; wand: Wand; mid: number; breedte: number; diepte: number; inspring: number; rect: Rechthoek; versleept?: boolean }
export interface PlanOpening { sleutel: string; soort: 'deur' | 'raam'; wand: Wand; /** begin langs de wand (m) */ start: number; breedte: number; hoogte: number; vanafVloer: number; /** scharnier aan begin of einde van de opening (deuren) */ scharnier: 'begin' | 'eind'; /** afstand van de wandlijn naar binnen (L-vorm) */ inspring: number; versleept?: boolean }
export interface Aanrecht { boven: number; rechts: number; diep: number; totaal: number; spoelbak?: Rechthoek; kookplaat?: Rechthoek; koelkast?: Rechthoek; vaatwasser?: Rechthoek }
export interface Vorm { soort: 'L' | 'nis'; /** L: het weggelaten stuk; nis: de uitsparing (buiten de hoofdrechthoek) */ rect: Rechthoek; wand?: Wand; hoek?: 'rb' | 'ro' | 'lb' | 'lo' }

export interface Indeling {
  L: number
  B: number
  oppervlak: number
  /** buitenlijn van de vloer (m), met de klok mee */
  omtrekPunten: [number, number][]
  /** omhullende van de vloer (m); bij een nis valt die buiten 0..L / 0..B */
  kader: { x0: number; y0: number; x1: number; y1: number }
  vorm?: Vorm
  deuren: PlanOpening[]
  ramen: PlanOpening[]
  douche?: Rechthoek & { versleept?: boolean }
  /** inbouwnis in de achterwand van de douche (ligt in de wand, y < 0 t.o.v. de douche) */
  nis?: Rechthoek
  items: WandItem[]
  aanrecht?: Aanrecht
  /** aanbouw: doorbraak in de bestaande gevel (bovenwand) en dakoverstek, in m */
  aanbouw?: { doorbraak: number; overstek: number }
}

export const TOILET = { breedte: 0.38, diepte: 0.65 }
export const FONTEIN = { breedte: 0.3, diepte: 0.22 }
export const BAD = { breedte: 0.75, lengte: 1.7 }
export const RADIATOR = { breedte: 0.5, diepte: 0.08 }
export const VOORZETWAND = { breedte: 1.2, diepte: 0.15 }
export const AANRECHT_DIEPTE = 0.6
export const PLANK = { lengte: 1.2, breedte: 0.2 }
/** raster waarop versleepte onderdelen vallen (m) */
export const RASTER = 0.05
/** typen waarvoor de vorm (L/nis) meetelt */
export const VORM_TYPES: ProjectType[] = ['badkamer', 'toilet', 'keuken', 'vloer']

const klem = (x: number, a: number, b: number) => Math.min(Math.max(x, a), Math.max(a, b))
const pos = (n: number | undefined) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0)
const eindig = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)
export const opRaster = (m: number, r = RASTER) => Math.round(m / r) * r
const isWand = (w: unknown): w is Wand => w === 'boven' || w === 'rechts' || w === 'onder' || w === 'links'
export const wandLengte = (w: Wand, L: number, B: number) => (w === 'boven' || w === 'onder' ? L : B)

export const rechthoekOverlap = (a: Rechthoek, b: Rechthoek, marge = 0.01) =>
  a.x < b.x + b.w - marge && a.x + a.w > b.x + marge && a.y < b.y + b.h - marge && a.y + a.h > b.y + marge

/** Leest een (mogelijk ongeldige) vorm uit de afmetingen; ongeldig of te groot = rechthoek. */
export function leesVorm(v: RuimteVorm | undefined, L: number, B: number): Vorm | undefined {
  if (!v || (v.soort !== 'L' && v.soort !== 'nis')) return undefined
  const a = pos(v.a)
  const b = pos(v.b)
  if (a < 0.1 || b < 0.1) return undefined
  if (v.soort === 'L') {
    if (a > L - 0.3 || b > B - 0.3) return undefined
    const hoek = v.hoek === 'ro' || v.hoek === 'lb' || v.hoek === 'lo' ? v.hoek : 'rb'
    const x = hoek[0] === 'r' ? L - a : 0
    const y = hoek[1] === 'b' ? 0 : B - b
    return { soort: 'L', hoek, rect: { x, y, w: a, h: b } }
  }
  const wand = isWand(v.wand) ? v.wand : 'boven'
  const len = wandLengte(wand, L, B)
  if (a > len - 0.05) return undefined
  const d = Math.min(b, 5)
  const p = klem(eindig(v.pos) ? v.pos : (len - a) / 2, 0, len - a)
  const rect = wand === 'boven' ? { x: p, y: -d, w: a, h: d } : wand === 'onder' ? { x: p, y: B, w: a, h: d } : wand === 'links' ? { x: -d, y: p, w: d, h: a } : { x: L, y: p, w: d, h: a }
  return { soort: 'nis', wand, rect }
}

/** Oppervlak- en omtrekcorrectie van de vorm t.o.v. de rechthoek L × B (m², m). Een L-vorm heeft dezelfde omtrek. */
export function vormCorrectie(v: RuimteVorm | undefined, L: number, B: number): { vloer: number; omtrek: number } {
  const f = leesVorm(v, L, B)
  if (!f) return { vloer: 0, omtrek: 0 }
  if (f.soort === 'L') return { vloer: -f.rect.w * f.rect.h, omtrek: 0 }
  const diep = f.wand === 'boven' || f.wand === 'onder' ? f.rect.h : f.rect.w
  return { vloer: f.rect.w * f.rect.h, omtrek: 2 * diep }
}

function omtrekVan(L: number, B: number, v?: Vorm): [number, number][] {
  if (!v) return [[0, 0], [L, 0], [L, B], [0, B]]
  const r = v.rect
  if (v.soort === 'L') {
    switch (v.hoek) {
      case 'rb': return [[0, 0], [r.x, 0], [r.x, r.h], [L, r.h], [L, B], [0, B]]
      case 'ro': return [[0, 0], [L, 0], [L, r.y], [r.x, r.y], [r.x, B], [0, B]]
      case 'lb': return [[r.w, 0], [L, 0], [L, B], [0, B], [0, r.h], [r.w, r.h]]
      default: return [[0, 0], [L, 0], [L, B], [r.w, B], [r.w, r.y], [0, r.y]]
    }
  }
  switch (v.wand) {
    case 'boven': return [[0, 0], [r.x, 0], [r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, 0], [L, 0], [L, B], [0, B]]
    case 'onder': return [[0, 0], [L, 0], [L, B], [r.x + r.w, B], [r.x + r.w, B + r.h], [r.x, B + r.h], [r.x, B], [0, B]]
    case 'links': return [[0, 0], [L, 0], [L, B], [0, B], [0, r.y + r.h], [r.x, r.y + r.h], [r.x, r.y], [0, r.y]]
    default: return [[0, 0], [L, 0], [L, r.y], [L + r.w, r.y], [L + r.w, r.y + r.h], [L, r.y + r.h], [L, B], [0, B]]
  }
}

/** Afstand (m) van de buitenwand naar de echte wandlijn op deze plek: bij een L-vorm ligt de wand in de weggelaten hoek verder naar binnen. */
export function wandInspring(v: Vorm | undefined, wand: Wand, langs: number): number {
  if (!v || v.soort !== 'L') return 0
  const r = v.rect
  if ((wand === 'boven' && v.hoek?.[1] === 'b') || (wand === 'onder' && v.hoek?.[1] === 'o')) return langs > r.x - 1e-6 && langs < r.x + r.w + 1e-6 ? r.h : 0
  if ((wand === 'links' && v.hoek?.[0] === 'l') || (wand === 'rechts' && v.hoek?.[0] === 'r')) return langs > r.y - 1e-6 && langs < r.y + r.h + 1e-6 ? r.w : 0
  return 0
}

/** Het rechte stuk wand waar `langs` op ligt: bij een L-vorm is een wand in tweeën geknipt (buiten- en binnenstuk). */
export function wandSegment(v: Vorm | undefined, wand: Wand, langs: number, len: number): [number, number] {
  if (!v || v.soort !== 'L') return [0, len]
  const r = v.rect
  const horiz = wand === 'boven' || wand === 'onder'
  const raakt = horiz ? (wand === 'boven' ? v.hoek?.[1] === 'b' : v.hoek?.[1] === 'o') : (wand === 'links' ? v.hoek?.[0] === 'l' : v.hoek?.[0] === 'r')
  if (!raakt) return [0, len]
  const [r0, r1] = horiz ? [r.x, r.x + r.w] : [r.y, r.y + r.h]
  if (langs >= r0 - 1e-6 && langs <= r1 + 1e-6) return [r0, r1]
  return r0 > 1e-6 ? [0, r0] : [r1, len]
}

export function wandItemRect(wand: Wand, mid: number, breedte: number, diepte: number, L: number, B: number, inspring = 0): Rechthoek {
  switch (wand) {
    case 'boven': return { x: mid - breedte / 2, y: inspring, w: breedte, h: diepte }
    case 'onder': return { x: mid - breedte / 2, y: B - inspring - diepte, w: breedte, h: diepte }
    case 'links': return { x: inspring, y: mid - breedte / 2, w: diepte, h: breedte }
    case 'rechts': return { x: L - inspring - diepte, y: mid - breedte / 2, w: diepte, h: breedte }
  }
}

/** Verdeelt deuren en ramen over de wanden (voorkeursvolgorde), zonder elkaar te overlappen. */
function plaatsOpeningen(
  L: number, B: number,
  rijen: { sleutel: string; soort: 'deur' | 'raam'; breedte: number; hoogte: number; vanafVloer: number }[],
  deurWanden: Wand[], raamWanden: Wand[],
  vrij: Partial<Record<Wand, [number, number]>>,
  enkeleDeurNaastHoek: 'links' | 'rechts',
): PlanOpening[] {
  type Rij = (typeof rijen)[number]
  const perWand: Record<Wand, Rij[]> = { boven: [], rechts: [], onder: [], links: [] }
  let d = 0
  let r = 0
  for (const x of rijen) {
    if (x.soort === 'deur') perWand[deurWanden[d++ % deurWanden.length]].push(x)
    else perWand[raamWanden[r++ % raamWanden.length]].push(x)
  }
  const uit: PlanOpening[] = []
  for (const wand of WANDEN) {
    const rij = perWand[wand]
    if (!rij.length) continue
    const len = wandLengte(wand, L, B)
    let [a, z] = vrij[wand] ?? [0, len]
    a = Math.max(0, a); z = Math.min(len, z)
    if (z - a < 0.45) { a = 0; z = len }
    const span = z - a
    const n = rij.length
    rij.sort((p, q) => (p.soort === q.soort ? 0 : p.soort === 'deur' ? -1 : 1))
    rij.forEach((o, i) => {
      const breedte = Math.max(0.3, Math.min(o.breedte, (span * 0.82) / n))
      const midden = a + (span * (i + 0.5)) / n
      let start = midden - breedte / 2
      let eind = false
      if (o.soort === 'deur' && n === 1 && (wand === 'onder' || wand === 'boven')) {
        if (enkeleDeurNaastHoek === 'links') start = a + Math.min(0.25, span * 0.1)
        else { start = z - breedte - Math.min(0.15, span * 0.1); eind = true }
      }
      start = klem(start, 0.02, len - breedte - 0.02)
      const scharnier: 'begin' | 'eind' = wand === 'rechts' || eind ? 'eind' : wand === 'onder' && n > 1 && i >= n / 2 ? 'eind' : 'begin'
      uit.push({ sleutel: o.sleutel, soort: o.soort, wand, start, breedte, hoogte: o.hoogte, vanafVloer: o.vanafVloer, scharnier, inspring: 0 })
    })
  }
  return uit
}

/** Sleutel van een opening in de posities. */
export const openingSleutel = (id: string) => `o:${id}`

export interface PlanInvoer { afmetingen: Afmetingen; scope: PlanScope; type: ProjectType; posities?: Posities }

export function maakIndeling({ afmetingen: a, scope: s, type, posities }: PlanInvoer): Indeling {
  const L = Math.min(100, Math.max(0.5, Number.isFinite(a.lengte) ? a.lengte : 0.5))
  const B = Math.min(100, Math.max(0.5, Number.isFinite(a.breedte) ? a.breedte : 0.5))
  const vorm = VORM_TYPES.includes(type) ? leesVorm(a.vorm, L, B) : undefined
  const cut = vorm?.soort === 'L' ? vorm.rect : undefined
  const rijen: Parameters<typeof plaatsOpeningen>[2] = []
  let nd = 0
  let nr = 0
  for (const [i, o] of (a.openingen ?? []).entries()) {
    if (o.type === 'deur' && nd++ < 3) rijen.push({ sleutel: openingSleutel(o.id || `d${i}`), soort: 'deur', breedte: pos(o.breedte) || 0.83, hoogte: pos(o.hoogte) || 2.11, vanafVloer: Math.max(0, o.vanafVloer || 0) })
    if (o.type === 'raam' && nr++ < 4) rijen.push({ sleutel: openingSleutel(o.id || `r${i}`), soort: 'raam', breedte: pos(o.breedte) || 0.6, hoogte: pos(o.hoogte) || 0.8, vanafVloer: Math.max(0, o.vanafVloer || 0) })
  }
  const vrij: Partial<Record<Wand, [number, number]>> = {}
  const items: WandItem[] = []
  let douche: Indeling['douche']
  let nis: Rechthoek | undefined
  let aanrecht: Aanrecht | undefined
  let deurWanden: Wand[] = ['onder', 'rechts', 'links']
  let raamWanden: Wand[] = ['boven', 'links', 'rechts', 'onder']
  const item = (soort: ItemSoort, wand: Wand, mid: number, breedte: number, diepte: number, inspring = 0): WandItem =>
    ({ sleutel: soort, soort, wand, mid, breedte, diepte, inspring, rect: wandItemRect(wand, mid, breedte, diepte, L, B, inspring) })

  if (type === 'badkamer') {
    const dW = klem(a.douche?.breedte || 0.9, 0.5, L * 0.55)
    let dD = klem(a.douche?.diepte || 1.2, 0.6, B * 0.75)
    if (s.inloopdouche) {
      // standaard rechtsboven; bij een L-vorm met die hoek eruit: in de binnenhoek eronder
      let y = 0
      if (cut && vorm?.hoek === 'rb') y = cut.h
      if (cut && vorm?.hoek === 'ro') dD = Math.min(dD, Math.max(0.6, B - cut.h))
      douche = { x: L - dW, y: Math.min(y, B - dD), w: dW, h: dD }
    }
    let badWand: Wand | undefined
    let badEind = 0
    if (s.bad) {
      const bl = Math.min(BAD.lengte, L - (douche ? dW + 0.05 : 0))
      if (bl >= 1.2) { badWand = 'boven'; badEind = bl; items.push(item('bad', 'boven', bl / 2, bl, BAD.breedte)) }
      else { badWand = 'links'; badEind = Math.min(BAD.lengte, B - 0.1); items.push(item('bad', 'links', badEind / 2, badEind, BAD.breedte)) }
    }
    if (s.toilet) {
      if (badWand === 'boven') items.push(item('toilet', 'links', BAD.breedte + 0.17 + TOILET.breedte / 2, TOILET.breedte, TOILET.diepte))
      else if (badWand === 'links') items.push(item('toilet', 'rechts', (douche ? douche.y + douche.h + 0.12 : 0.15) + TOILET.breedte / 2, TOILET.breedte, TOILET.diepte))
      else items.push(item('toilet', 'links', Math.max(0.4, B * 0.38), TOILET.breedte, TOILET.diepte))
    }
    const mw = klem(0.8, 0.45, L * 0.35)
    if (s.wastafelmeubel) items.push(item('wastafel', 'onder', L - 0.1 - mw / 2, mw, 0.46))
    if (s.fontein) items.push(item('fontein', 'boven', (douche ? L - douche.w - 0.3 : L - 0.3), FONTEIN.breedte, FONTEIN.diepte))
    vrij.boven = [badWand === 'boven' ? badEind + 0.05 : 0, L - (douche ? douche.w + 0.05 : 0)]
    vrij.onder = [0, L - (s.wastafelmeubel ? mw + 0.15 : 0)]
    vrij.rechts = [douche ? douche.y + douche.h + 0.05 : 0, B]
    if (badWand === 'links') { vrij.links = [badEind + 0.05, B]; deurWanden = ['onder', 'rechts'] }
  } else if (type === 'toilet') {
    if (s.toilet) items.push(item('toilet', 'links', Math.max(0.4, B * 0.5), TOILET.breedte, TOILET.diepte))
    if (s.fontein) items.push(item('fontein', 'boven', L - 0.22, FONTEIN.breedte, FONTEIN.diepte))
    deurWanden = B < 1.1 || L > B ? ['rechts', 'onder', 'links'] : ['onder', 'rechts', 'links']
    raamWanden = ['boven', 'links', 'onder', 'rechts']
  } else if (type === 'keuken') {
    const totaal = pos(a.spatwand?.lengte)
    const boven = Math.min(totaal, L)
    const rechts = Math.min(Math.max(0, totaal - L + AANRECHT_DIEPTE), B - AANRECHT_DIEPTE)
    if (totaal > 0) {
      aanrecht = { boven, rechts: Math.max(0, rechts), diep: AANRECHT_DIEPTE, totaal }
      const koelkast = !!s.apparatuur && boven >= 2.4
      if (koelkast) aanrecht.koelkast = { x: 0, y: 0, w: 0.6, h: 0.62 }
      const begin = koelkast ? 0.6 : 0
      if (boven - begin >= 1.2) {
        const cx = klem(begin + (boven - begin) * 0.35, begin + 0.5, boven - 0.5)
        aanrecht.spoelbak = { x: cx - 0.4, y: 0.07, w: 0.8, h: 0.46 }
        if (s.apparatuur && boven >= 2.2) {
          const cx2 = klem(boven * 0.8, cx + 1.1, boven - 0.35)
          if (cx2 - 0.3 >= cx + 0.45 && cx2 + 0.3 <= boven) aanrecht.kookplaat = { x: cx2 - 0.3, y: 0.06, w: 0.6, h: 0.48 }
          const vwx = cx + 0.4
          if (vwx + 0.6 <= (aanrecht.kookplaat ? aanrecht.kookplaat.x : boven) + 1e-6) aanrecht.vaatwasser = { x: vwx, y: 0.02, w: 0.6, h: 0.56 }
        }
      }
    }
    deurWanden = aanrecht && aanrecht.rechts > 0 ? ['onder', 'links'] : ['onder', 'rechts', 'links']
    raamWanden = aanrecht && aanrecht.rechts > 0 ? ['boven', 'links', 'onder'] : ['boven', 'links', 'rechts', 'onder']
    if (aanrecht && aanrecht.rechts === 0) vrij.rechts = [AANRECHT_DIEPTE, B]
  } else if (type === 'aanbouw') {
    deurWanden = ['onder', 'rechts', 'links']
    raamWanden = ['onder', 'links', 'rechts']
  }

  let openingen = plaatsOpeningen(L, B, rijen, deurWanden, raamWanden, vrij, type === 'toilet' ? 'rechts' : 'links')
  // keuken: raam boven de spoelbak als er maar één raam in de bovenwand zit
  if (aanrecht?.spoelbak) {
    const opBoven = openingen.filter((r) => r.soort === 'raam' && r.wand === 'boven')
    if (opBoven.length === 1) opBoven[0].start = klem(aanrecht.spoelbak.x + aanrecht.spoelbak.w / 2 - opBoven[0].breedte / 2, 0.02, L - opBoven[0].breedte - 0.02)
  }

  // — eigen posities (versleept) gaan voor de automatische indeling
  const p = posities ?? {}
  const magWand = (w: Wand) => !(type === 'aanbouw' && w === 'boven')
  openingen = openingen.map((o) => {
    const x = p[o.sleutel]
    if (!x || !isWand(x.w) || !eindig(x.p) || !magWand(x.w)) return o
    const len = wandLengte(x.w, L, B)
    const breedte = Math.min(o.breedte, len * 0.9)
    const [s0, s1] = wandSegment(vorm, x.w, x.p + breedte / 2, len)
    const start = s1 - s0 >= breedte + 0.04 ? klem(x.p, s0 + 0.02, s1 - breedte - 0.02) : klem(x.p, 0.02, len - breedte - 0.02)
    return { ...o, wand: x.w, breedte, start, scharnier: x.s === 'eind' ? 'eind' : x.s === 'begin' ? 'begin' : o.scharnier, versleept: true }
  })
  for (const it of items) {
    const x = p[it.sleutel]
    if (!x || !isWand(x.w) || !eindig(x.p)) continue
    const len = wandLengte(x.w, L, B)
    const [s0, s1] = wandSegment(vorm, x.w, x.p, len)
    it.wand = x.w
    it.mid = s1 - s0 >= it.breedte ? klem(x.p, s0 + it.breedte / 2, s1 - it.breedte / 2) : klem(x.p, it.breedte / 2, len - it.breedte / 2)
    it.versleept = true
  }
  if (douche && p.douche && eindig(p.douche.x) && eindig(p.douche.y)) {
    douche = { ...douche, x: klem(p.douche.x, 0, L - douche.w), y: klem(p.douche.y, 0, B - douche.h), versleept: true }
    // niet in het weggelaten stuk van een L-vorm: eronder of erboven schuiven
    if (cut && rechthoekOverlap(douche, cut)) douche.y = cut.y < 1e-6 ? Math.min(cut.h, B - douche.h) : Math.max(0, cut.y - douche.h)
  }

  // — extra symbolen die aan andere onderdelen vastzitten of een vrije wand zoeken
  const toilet = items.find((x) => x.soort === 'toilet')
  if (toilet && s.voorzetwand && (type === 'badkamer' || type === 'toilet')) {
    const len = wandLengte(toilet.wand, L, B)
    const [s0, s1] = wandSegment(vorm, toilet.wand, toilet.mid, len)
    const b = Math.min(VOORZETWAND.breedte, s1 - s0)
    items.push({ ...item('voorzetwand', toilet.wand, klem(toilet.mid, s0 + b / 2, s1 - b / 2), b, VOORZETWAND.diepte), versleept: toilet.versleept })
    toilet.inspring = VOORZETWAND.diepte
  }
  if (s.radiator && (type === 'badkamer' || type === 'toilet' || type === 'keuken' || type === 'vloer')) {
    const eigen = p.radiator
    let rad: WandItem | undefined
    if (eigen && isWand(eigen.w) && eindig(eigen.p)) {
      const len = wandLengte(eigen.w, L, B)
      rad = { ...item('radiator', eigen.w, klem(eigen.p, RADIATOR.breedte / 2, len - RADIATOR.breedte / 2), RADIATOR.breedte, RADIATOR.diepte), versleept: true }
    } else {
      const bezet = [...items.map((x) => x.rect), ...(douche ? [douche] : []), ...(aanrecht ? [{ x: 0, y: 0, w: aanrecht.boven, h: AANRECHT_DIEPTE }, { x: L - AANRECHT_DIEPTE, y: 0, w: AANRECHT_DIEPTE, h: AANRECHT_DIEPTE + aanrecht.rechts }] : [])]
      const kandidaten: [Wand, number][] = []
      for (const w of ['rechts', 'links', 'boven', 'onder'] as Wand[]) {
        const len = wandLengte(w, L, B)
        for (let f = 0.8; f >= 0.2; f -= 0.1) kandidaten.push([w, len * f])
      }
      for (const [w, m] of kandidaten) {
        const c = item('radiator', w, klem(opRaster(m), RADIATOR.breedte / 2, wandLengte(w, L, B) - RADIATOR.breedte / 2), RADIATOR.breedte, RADIATOR.diepte)
        const zone = { ...c.rect, x: c.rect.x - 0.05, y: c.rect.y - 0.05, w: c.rect.w + 0.1, h: c.rect.h + 0.25 }
        if (!bezet.some((r) => rechthoekOverlap(r, zone)) && !openingen.some((o) => o.wand === w && o.start < c.mid + 0.3 && o.start + o.breedte > c.mid - 0.3)) { rad = c; break }
      }
      rad ??= item('radiator', 'links', B * 0.75, RADIATOR.breedte, RADIATOR.diepte)
    }
    items.push(rad)
  }

  // — inspringing bij een L-vorm en rechthoeken opnieuw
  for (const it of items) {
    it.inspring += wandInspring(vorm, it.wand, it.mid)
    it.rect = wandItemRect(it.wand, it.mid, it.breedte, it.diepte, L, B, it.inspring)
  }
  for (const o of openingen) o.inspring = wandInspring(vorm, o.wand, o.start + o.breedte / 2)

  const tegenWand = (d: Rechthoek) => d.y < 0.01 || (vorm?.soort === 'L' && vorm.hoek === 'rb' && d.x >= vorm.rect.x - 0.01 && Math.abs(d.y - vorm.rect.h) < 0.01)
  if (s.nis && douche && type === 'badkamer' && tegenWand(douche)) nis = { x: douche.x + douche.w / 2 - 0.15, y: douche.y - 0.1, w: 0.3, h: 0.1 }
  const aanbouw = type === 'aanbouw' ? { doorbraak: klem(pos(a.aanbouw?.doorbraak), 0, L), overstek: klem(pos(a.aanbouw?.overstek), 0, 1) } : undefined
  const corr = vorm ? (vorm.soort === 'L' ? -vorm.rect.w * vorm.rect.h : vorm.rect.w * vorm.rect.h) : 0
  const pts = omtrekVan(L, B, vorm)
  const xs = pts.map((q) => q[0])
  const ys = pts.map((q) => q[1])
  return {
    L, B, oppervlak: L * B + corr, omtrekPunten: pts, kader: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }, vorm,
    deuren: openingen.filter((o) => o.soort === 'deur'), ramen: openingen.filter((o) => o.soort === 'raam'),
    douche, nis, items, aanrecht, aanbouw,
  }
}

/** Alle rechthoeken van vaste onderdelen (zonder voorzetwand en radiator, die tegen de wand liggen), voor controle op overlap. */
export function vasteVlakken(i: Indeling): { naam: string; rect: Rechthoek }[] {
  const v: { naam: string; rect: Rechthoek }[] = i.items.filter((it) => it.soort !== 'voorzetwand' && it.soort !== 'radiator').map((it) => ({ naam: it.soort, rect: it.rect }))
  if (i.douche) v.push({ naam: 'douche', rect: i.douche })
  return v
}

/** Vlak dat een deur openzwaait (vierkant met zijde = deurbreedte, vanaf het scharnier de ruimte in). */
export function deurZwaai(d: Pick<PlanOpening, 'wand' | 'start' | 'breedte' | 'scharnier'> & { inspring?: number }, L: number, B: number): Rechthoek {
  const r = d.breedte
  const h = d.scharnier === 'begin' ? d.start : d.start + d.breedte
  const i = d.inspring ?? 0
  switch (d.wand) {
    case 'onder': return { x: d.scharnier === 'begin' ? h : h - r, y: B - i - r, w: r, h: r }
    case 'boven': return { x: d.scharnier === 'begin' ? h : h - r, y: i, w: r, h: r }
    case 'links': return { x: i, y: d.scharnier === 'begin' ? h : h - r, w: r, h: r }
    case 'rechts': return { x: L - i - r, y: d.scharnier === 'begin' ? h : h - r, w: r, h: r }
  }
}

/** Vrije plek (midden, m) voor het oppervlaktelabel, zo dicht mogelijk bij het midden en buiten sanitair, aanrecht en deurzwaai. */
export function labelPlek(i: Indeling, breedte = 1.0, hoogte = 0.42): { x: number; y: number; vrij: boolean } {
  const vast: Rechthoek[] = [...i.items.map((it) => it.rect)]
  if (i.douche) vast.push(i.douche)
  if (i.vorm?.soort === 'L') vast.push(i.vorm.rect)
  if (i.aanrecht) {
    vast.push({ x: 0, y: 0, w: i.aanrecht.boven, h: i.aanrecht.diep + 0.22 })
    if (i.aanrecht.rechts > 0) vast.push({ x: i.L - i.aanrecht.diep, y: 0, w: i.aanrecht.diep, h: i.aanrecht.diep + i.aanrecht.rechts })
  }
  if (i.aanbouw && i.aanbouw.doorbraak > 0) vast.push({ x: 0, y: 0, w: i.L, h: 0.32 })
  const zwaai = i.deuren.map((d) => deurZwaai(d, i.L, i.B))
  const mx = i.L / 2
  const my = i.B / 2
  const zoek = (blok: Rechthoek[]) => {
    let beste: { x: number; y: number; d: number } | null = null
    for (let a = 1; a <= 11; a++) {
      for (let b = 1; b <= 11; b++) {
        const x = (i.L * a) / 12
        const y = (i.B * b) / 12
        const r = { x: x - breedte / 2, y: y - hoogte / 2, w: breedte, h: hoogte }
        if (r.x < 0.03 || r.y < 0.03 || r.x + r.w > i.L - 0.03 || r.y + r.h > i.B - 0.03) continue
        if (blok.some((k) => rechthoekOverlap(r, k, -0.04))) continue
        const d = (x - mx) ** 2 + ((y - my) * 1.4) ** 2
        if (!beste || d < beste.d) beste = { x, y, d }
      }
    }
    return beste
  }
  const gevonden = zoek([...vast, ...zwaai]) ?? zoek(vast)
  return gevonden ? { x: gevonden.x, y: gevonden.y, vrij: true } : { x: mx, y: my, vrij: false }
}

/**
 * Zet een sleeppunt (m, t.o.v. de hoofdrechthoek) om naar een positie: dichtstbijzijnde wand, op het raster.
 * Voor de douche: x/y op het raster, en tegen een wand als die binnen 15 cm ligt.
 */
export function sleepNaarPositie(
  soort: 'opening' | 'item' | 'douche',
  punt: { x: number; y: number },
  maat: { breedte: number; diepte?: number },
  L: number, B: number,
  opties: { geenBoven?: boolean; huidig?: PlanPositie } = {},
): PlanPositie {
  if (soort === 'douche') {
    const w = maat.breedte
    const h = maat.diepte ?? maat.breedte
    let x = klem(opRaster(punt.x - w / 2), 0, L - w)
    let y = klem(opRaster(punt.y - h / 2), 0, B - h)
    if (x < 0.15) x = 0
    if (L - w - x < 0.15) x = L - w
    if (y < 0.15) y = 0
    if (B - h - y < 0.15) y = B - h
    return { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 }
  }
  const afst: [Wand, number][] = [['boven', punt.y], ['onder', B - punt.y], ['links', punt.x], ['rechts', L - punt.x]]
  const kies = afst.filter(([w]) => !(opties.geenBoven && w === 'boven')).sort((a, b) => a[1] - b[1])[0][0]
  const len = wandLengte(kies, L, B)
  const langs = kies === 'boven' || kies === 'onder' ? punt.x : punt.y
  const b = Math.min(maat.breedte, len * 0.9)
  const p = soort === 'opening' ? klem(opRaster(langs - b / 2), 0.02, len - b - 0.02) : klem(opRaster(langs), b / 2, len - b / 2)
  return { w: kies, p: Math.round(p * 1000) / 1000, ...(opties.huidig?.s ? { s: opties.huidig.s } : {}) }
}

/** Ruimt posities op: alleen geldige sleutels en waarden, zodat er nooit rommel in de projectdata komt. */
export function leesPosities(x: unknown): Posities {
  if (!x || typeof x !== 'object') return {}
  const uit: Posities = {}
  for (const [k, v] of Object.entries(x as Record<string, unknown>).slice(0, 40)) {
    if (typeof k !== 'string' || k.length > 60 || !v || typeof v !== 'object') continue
    const r = v as Record<string, unknown>
    const p: PlanPositie = {}
    if (isWand(r.w)) p.w = r.w
    if (eindig(r.p)) p.p = Math.max(0, Math.min(100, r.p))
    if (eindig(r.x)) p.x = Math.max(0, Math.min(100, r.x))
    if (eindig(r.y)) p.y = Math.max(0, Math.min(100, r.y))
    if (r.s === 'begin' || r.s === 'eind') p.s = r.s
    if (Object.keys(p).length) uit[k] = p
  }
  return uit
}

/** Paren vaste onderdelen die elkaar overlappen (bijv. na verslepen), als namen. */
export function overlappingen(i: Indeling): [string, string][] {
  const v = vasteVlakken(i)
  const uit: [string, string][] = []
  for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) if (rechthoekOverlap(v[a].rect, v[b].rect, 0.02)) uit.push([v[a].naam, v[b].naam])
  return uit
}

/** Namen van sleepbare onderdelen (voor knoppen en schermlezers). */
export const ONDERDEEL_NAAM: Record<string, string> = { toilet: 'Toilet', wastafel: 'Wastafelmeubel', fontein: 'Fontein', bad: 'Ligbad', radiator: 'Radiator', douche: 'Inloopdouche', deur: 'Deur', raam: 'Raam' }

export interface PlanGeometrie { S: number; t: number; x0: number; y0: number; W: number; H: number; vbW: number; vbH: number; ov: number; band: number; kx0: number; ky0: number; kx1: number; ky1: number }

/** Schaal en marges van de tekening (px in de viewBox). */
export function planGeometrie(ind: Indeling, schilder = false): PlanGeometrie {
  const { L, B, kader } = ind
  const kw = kader.x1 - kader.x0
  const kh = kader.y1 - kader.y0
  const S = 260 / Math.max(kw, kh)
  const t = schilder ? 14 : 8
  const ov = ind.aanbouw ? ind.aanbouw.overstek * S : 0
  const band = ind.aanbouw ? 24 : 0
  const x0 = t + ov + 40 - kader.x0 * S
  const y0 = t + band + 40 - kader.y0 * S
  const vbW = x0 + kader.x1 * S + t + ov + 10
  const vbH = y0 + kader.y1 * S + t + ov + 36
  return { S, t, x0, y0, W: L * S, H: B * S, vbW, vbH, ov, band, kx0: x0 + kader.x0 * S, ky0: y0 + kader.y0 * S, kx1: x0 + kader.x1 * S, ky1: y0 + kader.y1 * S }
}

/** Kies een gangbare schaal waarbij de tekening op A4 past (breedte/hoogte in mm). */
export function kiesSchaal(g: PlanGeometrie, maxB = 178, maxH = 150): number {
  const bM = g.vbW / g.S
  const hM = g.vbH / g.S
  for (const n of [20, 25, 50, 100, 200]) if ((bM * 1000) / n <= maxB && (hM * 1000) / n <= maxH) return n
  return 500
}

