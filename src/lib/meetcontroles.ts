/**
 * Meetcontroles: Maatklaar rekent mee tijdens het inmeten en waarschuwt als maten niet kunnen kloppen.
 * Puur en in meters (teksten in cm). Nooit blokkerend: de vakman kent de klus beter dan de app.
 * Rood = kan echt niet, geel = let op. Wegklikken met "Klopt zo" bewaart de melding-id in
 * `project.offerte.meetKloptZo`; de id bevat de maten, dus als de maat verandert komt de melding terug.
 */
import type { Project } from './types'
import {
  BAD, deurZwaai, maakIndeling, ONDERDEEL_NAAM, overlappingen, rechthoekOverlap,
  type Indeling, type Rechthoek, type WandItem,
} from './plattegrondIndeling'

export type MeetErnst = 'rood' | 'geel'
export interface MeetMelding { id: string; ernst: MeetErnst; tekst: string }

type MeetProject = Pick<Project, 'type' | 'afmetingen' | 'scope' | 'plattegrond' | 'offerte'>

const TOL = 0.01
/** standaardhoogte douchewand/cabine waartegen de plafondhoogte wordt gelegd (m) */
export const DOUCHE_HOOGTE = 2.0
/** onder deze vrije ruimte vóór toilet/wastafel wordt het krap (m); 50 cm knieruimte in een toilet is normaal */
export const LOOPRUIMTE_MIN = 0.5

const cm = (m: number) => Math.round(m * 100)
const geldig = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0
const naam = (sleutel: string) => (ONDERDEEL_NAAM[sleutel] ?? sleutel).toLowerCase()

/** Alle meetmeldingen voor dit project, zonder de met "Klopt zo" weggeklikte. Rood eerst. */
export function meetMeldingen(p: MeetProject): MeetMelding[] {
  const a = p.afmetingen
  if (!a || !geldig(a.lengte) || !geldig(a.breedte)) return []
  const L = a.lengte
  const B = a.breedte
  const s = p.scope
  const uit: MeetMelding[] = []
  const meld = (id: string, ernst: MeetErnst, tekst: string) => uit.push({ id, ernst, tekst })

  // 1. Object past niet in de ruimte (ruwe maten: de plattegrond klemt objecten al binnen de ruimte)
  if (s.bad && BAD.lengte > Math.max(L, B) + TOL) {
    meld(`meet-bad-te-lang-${cm(BAD.lengte)}-${cm(Math.max(L, B))}`, 'rood',
      `Let op: het ligbad (${cm(BAD.lengte)} cm) is langer dan de ruimte (${cm(Math.max(L, B))} cm). Klopt de maat?`)
  } else if (s.bad && BAD.breedte > Math.min(L, B) + TOL) {
    meld(`meet-bad-te-breed-${cm(BAD.breedte)}-${cm(Math.min(L, B))}`, 'rood',
      `Let op: het ligbad (${cm(BAD.breedte)} cm breed) is breder dan de ruimte (${cm(Math.min(L, B))} cm). Klopt de maat?`)
  }
  if (s.inloopdouche && geldig(a.douche?.breedte) && geldig(a.douche?.diepte)
    && (a.douche.breedte > L + TOL || a.douche.diepte > B + TOL)) {
    meld(`meet-douche-te-groot-${cm(a.douche.breedte)}x${cm(a.douche.diepte)}-${cm(L)}x${cm(B)}`, 'rood',
      `Let op: de douchezone (${cm(a.douche.breedte)} × ${cm(a.douche.diepte)} cm) is groter dan de ruimte (${cm(L)} × ${cm(B)} cm). Klopt de maat?`)
  }

  // 5. Plafondhoogte versus douche en tegelhoogte
  if (geldig(a.hoogte)) {
    if (s.inloopdouche && a.hoogte < DOUCHE_HOOGTE - TOL) {
      meld(`meet-plafond-douche-${cm(a.hoogte)}`, 'rood',
        `Plafond is ${cm(a.hoogte)} cm, een douchewand is ${cm(DOUCHE_HOOGTE)} cm. Dat past niet onder het plafond.`)
    }
    if (s.wandtegels && geldig(a.tegelhoogte) && a.tegelhoogte > a.hoogte + TOL) {
      meld(`meet-tegelhoogte-${cm(a.tegelhoogte)}-${cm(a.hoogte)}`, 'rood',
        `Tegelhoogte (${cm(a.tegelhoogte)} cm) is hoger dan het plafond (${cm(a.hoogte)} cm). Typfout?`)
    }
  }

  const ind = maakIndeling({ afmetingen: a, scope: s, type: p.type, posities: p.plattegrond?.pos })
  // Positie-controles alleen op wat de vakman zelf heeft versleept: de automatische indeling is
  // schematisch en zou anders op een standaardruimte al meldingen geven die nergens op slaan.
  const vlakken = [
    ...ind.items.filter((it) => it.soort !== 'voorzetwand' && it.soort !== 'radiator')
      .map((it) => ({ naam: it.soort as string, rect: it.rect, versleept: !!it.versleept })),
    ...(ind.douche ? [{ naam: 'douche', rect: ind.douche, versleept: !!ind.douche.versleept }] : []),
  ]
  const versleeptVan = new Map(vlakken.map((v) => [v.naam, v.versleept]))

  // 2. Object steekt buiten de plattegrond (of in het weggelaten stuk van een L-vorm)
  for (const vlak of vlakken) {
    if (vlak.versleept && buitenRuimte(vlak.rect, ind)) {
      meld(`meet-buiten-${vlak.naam}`, 'rood',
        `Het ${naam(vlak.naam) === 'inloopdouche' ? 'douchevlak' : naam(vlak.naam)} valt deels buiten de plattegrond. Even verschuiven of de maat checken?`)
    }
  }

  // 3. Objecten overlappen elkaar
  for (const [x, y] of overlappingen(ind)) {
    if (!versleeptVan.get(x) && !versleeptVan.get(y)) continue
    meld(`meet-overlap-${x}-${y}`, 'geel',
      `${hoofdletter(naam(x))} en ${naam(y)} overlappen elkaar op de plattegrond. Klopt de indeling?`)
  }

  // 4. Deur draait tegen sanitair aan
  for (const deur of ind.deuren) {
    const zwaai = deurZwaai(deur, ind.L, ind.B)
    for (const vlak of vlakken) {
      if ((deur.versleept || vlak.versleept) && rechthoekOverlap(zwaai, vlak.rect, 0.02)) {
        meld(`meet-deur-${deur.sleutel}-${vlak.naam}`, 'geel',
          `De deur draait tegen ${lidwoord(vlak.naam)} ${naam(vlak.naam)} aan. In het echt gaat dat knellen.`)
      }
    }
  }

  // 6. Loopruimte vóór toilet en wastafel
  for (const item of ind.items) {
    if (item.soort !== 'toilet' && item.soort !== 'wastafel') continue
    const vrij = loopruimte(item, ind)
    if (vrij != null && vrij < LOOPRUIMTE_MIN - TOL) {
      meld(`meet-loopruimte-${item.soort}-${cm(vrij)}`, 'geel',
        `Weinig loopruimte voor ${lidwoord(item.soort)} ${naam(item.soort)}: ${cm(vrij)} cm. Kan, maar het wordt krap.`)
    }
  }

  const weg = new Set(p.offerte?.meetKloptZo ?? [])
  return uit
    .filter((m) => !weg.has(m.id))
    .sort((x, y) => (x.ernst === y.ernst ? 0 : x.ernst === 'rood' ? -1 : 1))
}

const hoofdletter = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const lidwoord = (sleutel: string) => (sleutel === 'bad' || sleutel === 'toilet' || sleutel === 'wastafel' ? 'het' : 'de')

function buitenRuimte(r: Rechthoek, ind: Indeling): boolean {
  if (r.x < -TOL || r.y < -TOL || r.x + r.w > ind.L + TOL || r.y + r.h > ind.B + TOL) return true
  return ind.vorm?.soort === 'L' && rechthoekOverlap(r, ind.vorm.rect, 0.02)
}

/**
 * Vrije diepte vóór een wanditem: van de voorkant tot de tegenoverliggende wand,
 * min wat een ander vast onderdeel in die strook inneemt. Null als niet te bepalen.
 */
function loopruimte(item: WandItem, ind: Indeling): number | null {
  const r = item.rect
  // Alleen zelf versleepte onderdelen tellen als obstakel: de automatische indeling is schematisch
  // en zou anders op een standaardbadkamer al vals alarm geven.
  const anderen = [
    ...ind.items.filter((x) => x.soort !== item.soort && (item.versleept || x.versleept)).map((x) => x.rect),
    ...(ind.douche && (item.versleept || ind.douche.versleept) ? [ind.douche] : []),
  ]
  let vrij: number
  switch (item.wand) {
    case 'boven': vrij = ind.B - (r.y + r.h); for (const o of anderen) if (strook(o.x, o.w, r.x, r.w) && o.y >= r.y + r.h - TOL) vrij = Math.min(vrij, o.y - (r.y + r.h)); break
    case 'onder': vrij = r.y; for (const o of anderen) if (strook(o.x, o.w, r.x, r.w) && o.y + o.h <= r.y + TOL) vrij = Math.min(vrij, r.y - (o.y + o.h)); break
    case 'links': vrij = ind.L - (r.x + r.w); for (const o of anderen) if (strook(o.y, o.h, r.y, r.h) && o.x >= r.x + r.w - TOL) vrij = Math.min(vrij, o.x - (r.x + r.w)); break
    case 'rechts': vrij = r.x; for (const o of anderen) if (strook(o.y, o.h, r.y, r.h) && o.x + o.w <= r.x + TOL) vrij = Math.min(vrij, r.x - (o.x + o.w)); break
  }
  return Number.isFinite(vrij) ? Math.max(0, vrij) : null
}

/** Overlappen twee stroken (begin + lengte) elkaar echt, niet alleen rakend? */
const strook = (a0: number, aL: number, b0: number, bL: number) => a0 < b0 + bL - 0.02 && a0 + aL > b0 + 0.02
