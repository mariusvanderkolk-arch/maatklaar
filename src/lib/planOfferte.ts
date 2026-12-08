import { effectieveScope } from './calc'
import { leesPosities, type PlanScope, type Posities } from './plattegrondIndeling'
import type { Afmetingen, Project, ProjectType, RuimteVorm, TileSpec } from './types'

/** Plattegrond-relevante scope-sleutels, in vaste volgorde (bitmasker in de offerte-link). */
const SCOPE_SLEUTELS = ['inloopdouche', 'toilet', 'wastafelmeubel', 'fontein', 'spatwand', 'legvloer', 'bad', 'nis', 'apparatuur', 'plinten', 'radiator', 'voorzetwand', 'wandtegels', 'vloertegels'] as const
const PLAN_TYPES: ProjectType[] = ['badkamer', 'toilet', 'keuken', 'vloer', 'aanbouw']

/**
 * Compacte plattegrond voor de offerte (klantlink, PDF). Alleen maten en indeling, geen prijzen.
 * t = type, a = [L, B, H, tegelhoogte], o = openingen [deur(1)/raam(0), breedte, hoogte, vanafVloer, id],
 * s = scope-bitmasker, d = douche [b, d], sw = spatwand [l, h], ab = aanbouw, v = vorm, p = eigen posities,
 * vt/wt = vloer-/wandtegel [l, b] in cm.
 */
export interface CompactPlan {
  t: ProjectType
  a: [number, number, number, number]
  o: [0 | 1, number, number, number, string][]
  s: number
  d: [number, number]
  sw: [number, number]
  ab?: [number, number]
  v?: RuimteVorm
  p?: Posities
  vt?: [number, number]
  wt?: [number, number]
}

export interface PlanData {
  type: ProjectType
  afmetingen: Afmetingen
  scope: PlanScope & { vloertegels?: boolean }
  posities: Posities
  vloertegel?: TileSpec
  wandtegel?: TileSpec
}

const r2 = (n: number) => Math.round(n * 100) / 100
const tegel = (l: number, b: number): TileSpec => ({ lengte: l, breedte: b, m2PerDoos: 1, dikte: 9, voeg: 3 })

/** Heeft dit projecttype een opmeten-plattegrond die op de offerte kan? */
export const heeftPlanBijlage = (p: Project) => PLAN_TYPES.includes(p.type)

/**
 * Komt de plattegrond op de offerte? Standaard ja, behalve bij een offerte die al ter ondertekening is gedeeld
 * vóórdat deze bijlage bestond: die blijft ongewijzigd (anders telt hij als nieuwe versie) tot je hem zelf aanzet.
 */
export function planOpOfferte(p: Project): boolean {
  if (!heeftPlanBijlage(p)) return false
  const k = p.plattegrond?.uitOfferte
  return k === undefined ? !p.offerte?.teken : !k
}

/** Plattegrond voor de offerte, of undefined als dit projecttype geen plattegrond heeft of hij uit staat. */
export function planVoorOfferte(p: Project): CompactPlan | undefined {
  if (!planOpOfferte(p)) return undefined
  const a = p.afmetingen
  const s = effectieveScope(p) as Record<string, boolean | undefined>
  let mask = 0
  SCOPE_SLEUTELS.forEach((k, i) => { if (s[k]) mask |= 1 << i })
  const pos = leesPosities(p.plattegrond?.pos)
  return {
    t: p.type,
    a: [r2(a.lengte), r2(a.breedte), r2(a.hoogte), r2(a.tegelhoogte)],
    o: (a.openingen ?? []).slice(0, 12).map((o) => [o.type === 'deur' ? 1 : 0, r2(o.breedte), r2(o.hoogte), r2(o.vanafVloer), String(o.id).slice(0, 24)]),
    s: mask,
    d: [r2(a.douche?.breedte ?? 0), r2(a.douche?.diepte ?? 0)],
    sw: [r2(a.spatwand?.lengte ?? 0), r2(a.spatwand?.hoogte ?? 0)],
    ...(a.aanbouw ? { ab: [r2(a.aanbouw.doorbraak), r2(a.aanbouw.overstek)] as [number, number] } : {}),
    ...(a.vorm ? { v: a.vorm } : {}),
    ...(Object.keys(pos).length ? { p: pos } : {}),
    ...(s.vloertegels && p.vloertegel ? { vt: [p.vloertegel.lengte, p.vloertegel.breedte] as [number, number] } : {}),
    ...(s.wandtegels && p.wandtegel ? { wt: [p.wandtegel.lengte, p.wandtegel.breedte] as [number, number] } : {}),
  }
}

const num = (x: unknown, min: number, max: number, d = 0) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : d)
const paar = (x: unknown, max: number): [number, number] | undefined =>
  Array.isArray(x) && x.length >= 2 ? [num(x[0], 0, max), num(x[1], 0, max)] : undefined
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)

function leesVormVeld(x: unknown): RuimteVorm | undefined {
  if (!isObj(x) || (x.soort !== 'L' && x.soort !== 'nis')) return undefined
  const hoek = ['rb', 'ro', 'lb', 'lo'].includes(x.hoek as string) ? (x.hoek as RuimteVorm['hoek']) : undefined
  const wand = ['boven', 'rechts', 'onder', 'links'].includes(x.wand as string) ? (x.wand as RuimteVorm['wand']) : undefined
  return {
    soort: x.soort,
    ...(hoek ? { hoek } : {}),
    ...(wand ? { wand } : {}),
    a: num(x.a, 0, 100),
    b: num(x.b, 0, 100),
    ...(typeof x.pos === 'number' ? { pos: num(x.pos, 0, 100) } : {}),
  }
}

/** Valideert een plattegrond uit een (mogelijk gemanipuleerde) offerte-link. */
export function leesCompactPlan(x: unknown): CompactPlan | undefined {
  if (!isObj(x) || !PLAN_TYPES.includes(x.t as ProjectType) || !Array.isArray(x.a) || x.a.length < 4) return undefined
  const a = x.a.map((n) => num(n, 0, 100)) as [number, number, number, number]
  if (a[0] <= 0 || a[1] <= 0) return undefined
  const o = (Array.isArray(x.o) ? x.o : [])
    .filter((r): r is unknown[] => Array.isArray(r))
    .slice(0, 12)
    .map((r) => [r[0] === 1 ? 1 : 0, num(r[1], 0, 20), num(r[2], 0, 10), num(r[3], 0, 10), typeof r[4] === 'string' ? r[4].slice(0, 24) : ''] as [0 | 1, number, number, number, string])
  const v = leesVormVeld(x.v)
  const p = leesPosities(x.p)
  const ab = paar(x.ab, 100)
  const vt = paar(x.vt, 400)
  const wt = paar(x.wt, 400)
  return {
    t: x.t as ProjectType,
    a,
    o,
    s: Math.trunc(num(x.s, 0, 2 ** SCOPE_SLEUTELS.length - 1)),
    d: paar(x.d, 20) ?? [0, 0],
    sw: paar(x.sw, 100) ?? [0, 0],
    ...(ab ? { ab } : {}),
    ...(v ? { v } : {}),
    ...(Object.keys(p).length ? { p } : {}),
    ...(vt && vt[0] > 0 && vt[1] > 0 ? { vt } : {}),
    ...(wt && wt[0] > 0 && wt[1] > 0 ? { wt } : {}),
  }
}

/** Zet een compacte plattegrond terug om naar de invoer van <Plattegrond> en <WandAanzichten>. */
export function planUitCompact(c: CompactPlan): PlanData {
  const scope: Record<string, boolean> = {}
  SCOPE_SLEUTELS.forEach((k, i) => { if (c.s & (1 << i)) scope[k] = true })
  return {
    type: c.t,
    afmetingen: {
      lengte: c.a[0], breedte: c.a[1], hoogte: c.a[2], tegelhoogte: c.a[3],
      openingen: c.o.map((r, i) => ({ id: r[4] || `o${i}`, type: r[0] ? 'deur' : 'raam', breedte: r[1], hoogte: r[2], vanafVloer: r[3] })),
      douche: { breedte: c.d[0], diepte: c.d[1] },
      egaliseerDikte: 0,
      spatwand: { lengte: c.sw[0], hoogte: c.sw[1] },
      ...(c.ab ? { aanbouw: { doorbraak: c.ab[0], overstek: c.ab[1] } } : {}),
      ...(c.v ? { vorm: c.v } : {}),
    },
    scope,
    posities: c.p ?? {},
    ...(c.vt ? { vloertegel: tegel(c.vt[0], c.vt[1]) } : {}),
    ...(c.wt ? { wandtegel: tegel(c.wt[0], c.wt[1]) } : {}),
  }
}
