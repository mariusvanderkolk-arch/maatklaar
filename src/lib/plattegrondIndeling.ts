/**
 * Indeling van de schematische plattegrond (opmeten-stap, demo, hero). Puur en in meters, zodat het testbaar is.
 * Oorsprong linksboven, y naar beneden. Posities van deuren, ramen en sanitair zijn indicatief: de app bewaart
 * alleen aantallen en breedtes, geen exacte plek. Maten, oppervlak en aanrecht volgen wel de ingevoerde waarden.
 */
import type { Afmetingen, ProjectType, Scope } from './types'

export type Wand = 'boven' | 'rechts' | 'onder' | 'links'
export type PlanScope = Partial<Pick<Scope, 'inloopdouche' | 'toilet' | 'wastafelmeubel' | 'fontein' | 'spatwand' | 'legvloer' | 'bad' | 'nis' | 'apparatuur' | 'plinten'>>

export interface Rechthoek { x: number; y: number; w: number; h: number }
/** Vast onderdeel tegen een wand. `mid` = midden langs de wand (m, vanaf de linker- of bovenhoek). */
export interface WandItem { soort: 'toilet' | 'wastafel' | 'fontein' | 'bad'; wand: Wand; mid: number; breedte: number; diepte: number; rect: Rechthoek }
export interface PlanOpening { wand: Wand; /** begin langs de wand (m) */ start: number; breedte: number; /** scharnier aan begin of einde van de opening (deuren) */ scharnier: 'begin' | 'eind' }
export interface Aanrecht { boven: number; rechts: number; diep: number; totaal: number; spoelbak?: Rechthoek; kookplaat?: Rechthoek }

export interface Indeling {
  L: number
  B: number
  oppervlak: number
  deuren: PlanOpening[]
  ramen: PlanOpening[]
  douche?: Rechthoek
  /** inbouwnis in de achterwand van de douche (ligt in de wand, y < 0) */
  nis?: Rechthoek
  items: WandItem[]
  aanrecht?: Aanrecht
  /** aanbouw: doorbraak in de bestaande gevel (bovenwand) en dakoverstek, in m */
  aanbouw?: { doorbraak: number; overstek: number }
}

export const TOILET = { breedte: 0.38, diepte: 0.65 }
export const FONTEIN = { breedte: 0.3, diepte: 0.22 }
export const BAD = { breedte: 0.75, lengte: 1.7 }
export const AANRECHT_DIEPTE = 0.6
export const PLANK = { lengte: 1.2, breedte: 0.2 }

const klem = (x: number, a: number, b: number) => Math.min(Math.max(x, a), Math.max(a, b))
const pos = (n: number | undefined) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0)

export function wandItemRect(wand: Wand, mid: number, breedte: number, diepte: number, L: number, B: number): Rechthoek {
  switch (wand) {
    case 'boven': return { x: mid - breedte / 2, y: 0, w: breedte, h: diepte }
    case 'onder': return { x: mid - breedte / 2, y: B - diepte, w: breedte, h: diepte }
    case 'links': return { x: 0, y: mid - breedte / 2, w: diepte, h: breedte }
    case 'rechts': return { x: L - diepte, y: mid - breedte / 2, w: diepte, h: breedte }
  }
}

const maakItem = (soort: WandItem['soort'], wand: Wand, mid: number, breedte: number, diepte: number, L: number, B: number): WandItem =>
  ({ soort, wand, mid, breedte, diepte, rect: wandItemRect(wand, mid, breedte, diepte, L, B) })

/** Verdeelt deuren en ramen over de wanden (voorkeursvolgorde), zonder elkaar te overlappen. */
function plaatsOpeningen(
  L: number, B: number,
  deuren: number[], ramen: number[],
  deurWanden: Wand[], raamWanden: Wand[],
  vrij: Partial<Record<Wand, [number, number]>>,
  enkeleDeurNaastHoek: 'links' | 'rechts',
): { deuren: PlanOpening[]; ramen: PlanOpening[] } {
  type Rij = { soort: 'deur' | 'raam'; breedte: number }
  const perWand: Record<Wand, Rij[]> = { boven: [], rechts: [], onder: [], links: [] }
  deuren.forEach((b, i) => perWand[deurWanden[i % deurWanden.length]].push({ soort: 'deur', breedte: b }))
  ramen.forEach((b, i) => perWand[raamWanden[i % raamWanden.length]].push({ soort: 'raam', breedte: b }))
  const uit = { deuren: [] as PlanOpening[], ramen: [] as PlanOpening[] }
  for (const wand of ['boven', 'rechts', 'onder', 'links'] as Wand[]) {
    const rij = perWand[wand]
    if (!rij.length) continue
    const len = wand === 'boven' || wand === 'onder' ? L : B
    let [a, z] = vrij[wand] ?? [0, len]
    a = Math.max(0, a); z = Math.min(len, z)
    if (z - a < 0.45) { a = 0; z = len }
    const span = z - a
    const n = rij.length
    // eerst deuren, dan ramen
    rij.sort((p, q) => (p.soort === q.soort ? 0 : p.soort === 'deur' ? -1 : 1))
    rij.forEach((r, i) => {
      const breedte = Math.max(0.3, Math.min(r.breedte, (span * 0.82) / n))
      const midden = a + (span * (i + 0.5)) / n
      let start = midden - breedte / 2
      let eind = false
      if (r.soort === 'deur' && n === 1 && (wand === 'onder' || wand === 'boven')) {
        if (enkeleDeurNaastHoek === 'links') start = a + Math.min(0.25, span * 0.1)
        else { start = z - breedte - Math.min(0.15, span * 0.1); eind = true }
      }
      start = klem(start, 0.02, len - breedte - 0.02)
      const scharnier: 'begin' | 'eind' = wand === 'rechts' || eind ? 'eind' : wand === 'onder' && n > 1 && i >= n / 2 ? 'eind' : 'begin'
      uit[r.soort === 'deur' ? 'deuren' : 'ramen'].push({ wand, start, breedte, scharnier })
    })
  }
  return uit
}

export function maakIndeling({ afmetingen: a, scope: s, type }: { afmetingen: Afmetingen; scope: PlanScope; type: ProjectType }): Indeling {
  const L = Math.min(100, Math.max(0.5, Number.isFinite(a.lengte) ? a.lengte : 0.5))
  const B = Math.min(100, Math.max(0.5, Number.isFinite(a.breedte) ? a.breedte : 0.5))
  const openingen = a.openingen ?? []
  const deurBreedtes = openingen.filter((o) => o.type === 'deur').slice(0, 3).map((o) => pos(o.breedte) || 0.83)
  const raamBreedtes = openingen.filter((o) => o.type === 'raam').slice(0, 4).map((o) => pos(o.breedte) || 0.6)
  const vrij: Partial<Record<Wand, [number, number]>> = {}
  const items: WandItem[] = []
  let douche: Rechthoek | undefined
  let nis: Rechthoek | undefined
  let aanrecht: Aanrecht | undefined
  let deurWanden: Wand[] = ['onder', 'rechts', 'links']
  let raamWanden: Wand[] = ['boven', 'links', 'rechts', 'onder']

  if (type === 'badkamer') {
    const dW = klem(a.douche?.breedte || 0.9, 0.5, L * 0.55)
    const dD = klem(a.douche?.diepte || 1.2, 0.6, B * 0.75)
    if (s.inloopdouche) douche = { x: L - dW, y: 0, w: dW, h: dD }
    let badWand: Wand | undefined
    let badEind = 0
    if (s.bad) {
      const bl = Math.min(BAD.lengte, L - (douche ? dW + 0.05 : 0))
      if (bl >= 1.2) { badWand = 'boven'; badEind = bl; items.push(maakItem('bad', 'boven', bl / 2, bl, BAD.breedte, L, B)) }
      else { badWand = 'links'; badEind = Math.min(BAD.lengte, B - 0.1); items.push(maakItem('bad', 'links', badEind / 2, badEind, BAD.breedte, L, B)) }
    }
    if (s.toilet) {
      if (badWand === 'boven') items.push(maakItem('toilet', 'links', BAD.breedte + 0.17 + TOILET.breedte / 2, TOILET.breedte, TOILET.diepte, L, B))
      else if (badWand === 'links') items.push(maakItem('toilet', 'rechts', (douche ? douche.h + 0.12 : 0.15) + TOILET.breedte / 2, TOILET.breedte, TOILET.diepte, L, B))
      else items.push(maakItem('toilet', 'links', Math.max(0.4, B * 0.38), TOILET.breedte, TOILET.diepte, L, B))
    }
    const mw = klem(0.8, 0.45, L * 0.35)
    if (s.wastafelmeubel) items.push(maakItem('wastafel', 'onder', L - 0.1 - mw / 2, mw, 0.46, L, B))
    if (s.fontein) items.push(maakItem('fontein', 'boven', (douche ? L - douche.w - 0.3 : L - 0.3), FONTEIN.breedte, FONTEIN.diepte, L, B))
    if (s.nis && douche) nis = { x: douche.x + douche.w / 2 - 0.15, y: -0.1, w: 0.3, h: 0.1 }
    vrij.boven = [badWand === 'boven' ? badEind + 0.05 : 0, L - (douche ? douche.w + 0.05 : 0)]
    vrij.onder = [0, L - (s.wastafelmeubel ? mw + 0.15 : 0)]
    vrij.rechts = [douche ? douche.h + 0.05 : 0, B]
    if (badWand === 'links') vrij.links = [badEind + 0.05, B]
    if (badWand === 'links') deurWanden = ['onder', 'rechts']
  } else if (type === 'toilet') {
    if (s.toilet) items.push(maakItem('toilet', 'links', Math.max(0.4, B * 0.5), TOILET.breedte, TOILET.diepte, L, B))
    if (s.fontein) items.push(maakItem('fontein', 'boven', L - 0.22, FONTEIN.breedte, FONTEIN.diepte, L, B))
    deurWanden = B < 1.1 || L > B ? ['rechts', 'onder', 'links'] : ['onder', 'rechts', 'links']
    raamWanden = ['boven', 'links', 'onder', 'rechts']
  } else if (type === 'keuken') {
    const totaal = pos(a.spatwand?.lengte)
    const boven = Math.min(totaal, L)
    const rechts = Math.min(Math.max(0, totaal - L + AANRECHT_DIEPTE), B - AANRECHT_DIEPTE)
    if (totaal > 0) {
      aanrecht = { boven, rechts: Math.max(0, rechts), diep: AANRECHT_DIEPTE, totaal }
      if (boven >= 1.2) {
        const cx = klem(boven * 0.35, 0.9, boven - 0.5)
        aanrecht.spoelbak = { x: cx - 0.4, y: 0.07, w: 0.8, h: 0.46 }
        if (s.apparatuur && boven >= 2.2) {
          const cx2 = klem(boven * 0.78, 1.5, boven - 0.35)
          if (cx2 - 0.3 >= cx + 0.45) aanrecht.kookplaat = { x: cx2 - 0.3, y: 0.06, w: 0.6, h: 0.48 }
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

  const geplaatst = plaatsOpeningen(L, B, deurBreedtes, raamBreedtes, deurWanden, raamWanden, vrij, type === 'toilet' ? 'rechts' : 'links')
  // keuken: raam boven het aanrecht (boven de spoelbak) als er maar één raam in de bovenwand zit
  if (aanrecht?.spoelbak) {
    const opBoven = geplaatst.ramen.filter((r) => r.wand === 'boven')
    if (opBoven.length === 1) opBoven[0].start = klem(aanrecht.spoelbak.x + aanrecht.spoelbak.w / 2 - opBoven[0].breedte / 2, 0.02, L - opBoven[0].breedte - 0.02)
  }
  const aanbouw = type === 'aanbouw' ? { doorbraak: klem(pos(a.aanbouw?.doorbraak), 0, L), overstek: klem(pos(a.aanbouw?.overstek), 0, 1) } : undefined
  return { L, B, oppervlak: L * B, deuren: geplaatst.deuren, ramen: geplaatst.ramen, douche, nis, items, aanrecht, aanbouw }
}

/** Alle rechthoeken van vaste onderdelen, voor controle op overlap. */
export function vasteVlakken(i: Indeling): { naam: string; rect: Rechthoek }[] {
  const v: { naam: string; rect: Rechthoek }[] = i.items.map((it) => ({ naam: it.soort, rect: it.rect }))
  if (i.douche) v.push({ naam: 'douche', rect: i.douche })
  return v
}

export const rechthoekOverlap = (a: Rechthoek, b: Rechthoek, marge = 0.01) =>
  a.x < b.x + b.w - marge && a.x + a.w > b.x + marge && a.y < b.y + b.h - marge && a.y + a.h > b.y + marge

/** Vlak dat een deur openzwaait (vierkant met zijde = deurbreedte, vanaf het scharnier de ruimte in). */
export function deurZwaai(d: PlanOpening, L: number, B: number): Rechthoek {
  const r = d.breedte
  const h = d.scharnier === 'begin' ? d.start : d.start + d.breedte
  switch (d.wand) {
    case 'onder': return { x: d.scharnier === 'begin' ? h : h - r, y: B - r, w: r, h: r }
    case 'boven': return { x: d.scharnier === 'begin' ? h : h - r, y: 0, w: r, h: r }
    case 'links': return { x: 0, y: d.scharnier === 'begin' ? h : h - r, w: r, h: r }
    case 'rechts': return { x: L - r, y: d.scharnier === 'begin' ? h : h - r, w: r, h: r }
  }
}

/** Vrije plek (midden, m) voor het oppervlaktelabel, zo dicht mogelijk bij het midden en buiten sanitair, aanrecht en deurzwaai. */
export function labelPlek(i: Indeling, breedte = 1.0, hoogte = 0.42): { x: number; y: number; vrij: boolean } {
  const vast: Rechthoek[] = [...i.items.map((it) => it.rect)]
  if (i.douche) vast.push(i.douche)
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
