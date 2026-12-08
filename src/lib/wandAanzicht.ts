import { getal } from './format'
import { wandLengte, type Indeling, type PlanScope, type Wand } from './plattegrondIndeling'
import type { Afmetingen, ProjectType } from './types'

export const WAND_NAAM: Record<Wand, string> = { boven: 'boven', rechts: 'rechts', onder: 'onder', links: 'links' }
const WERKBLAD = 0.9

/** Of wandaanzichten zinvol zijn voor dit project (tegelwerk of keuken). */
export const heeftAanzichten = (type: ProjectType) => type === 'badkamer' || type === 'toilet' || type === 'keuken'

/** Een element op een wand, in aanzicht-coördinaten: e = afstand vanaf links (gezien vanuit de ruimte), h = hoogte (m). */
export interface Stuk { soort: string; e0: number; e1: number; h0: number; h1: number; label?: string }

/** Plan-as naar aanzicht-as: bij 'onder' en 'links' kijk je vanuit de ruimte de andere kant op. */
const spiegel = (w: Wand, len: number, a: number, b: number): [number, number] => (w === 'onder' || w === 'links' ? [len - b, len - a] : [a, b])

/** Alles wat op wand `w` staat of hangt. */
export function wandStukken(ind: Indeling, w: Wand, a: Afmetingen, s: PlanScope, type: ProjectType): { len: number; stukken: Stuk[]; tegelhoogte: number } {
  const { L, B } = ind
  const len = wandLengte(w, L, B)
  const H = Math.max(0.5, a.hoogte || 2.6)
  const st: Stuk[] = []
  const zet = (soort: string, a0: number, a1: number, h0: number, h1: number, label?: string) => {
    const [e0, e1] = spiegel(w, len, Math.max(0, a0), Math.min(len, a1))
    if (e1 - e0 > 0.01) st.push({ soort, e0, e1, h0, h1: Math.min(H, h1), ...(label ? { label } : {}) })
  }
  const tegels = (type === 'badkamer' || type === 'toilet') && s.wandtegels
  const th = tegels ? Math.min(H, Math.max(0, a.tegelhoogte)) : 0

  // vorm: verspringing (L) of nis
  const v = ind.vorm
  if (v?.soort === 'L') {
    const r = v.rect
    if (w === 'boven' && r.y < 0.01) zet('verspring', r.x, r.x + r.w, 0, H, `verspringt ${getal(r.h)} m`)
    if (w === 'onder' && r.y + r.h > B - 0.01) zet('verspring', r.x, r.x + r.w, 0, H, `verspringt ${getal(r.h)} m`)
    if (w === 'links' && r.x < 0.01) zet('verspring', r.y, r.y + r.h, 0, H, `verspringt ${getal(r.w)} m`)
    if (w === 'rechts' && r.x + r.w > L - 0.01) zet('verspring', r.y, r.y + r.h, 0, H, `verspringt ${getal(r.w)} m`)
  } else if (v?.soort === 'nis' && v.wand === w) {
    const r = v.rect
    const [a0, a1] = w === 'boven' || w === 'onder' ? [r.x, r.x + r.w] : [r.y, r.y + r.h]
    zet('nis', a0, a1, 0, H, `nis ${getal(w === 'boven' || w === 'onder' ? r.h : r.w)} m diep`)
  }

  // douche tegen deze wand
  const d = ind.douche
  if (d) {
    const tegen = w === 'boven' ? d.y < 0.01 : w === 'onder' ? d.y + d.h > B - 0.01 : w === 'links' ? d.x < 0.01 : d.x + d.w > L - 0.01
    if (tegen) {
      const [a0, a1] = w === 'boven' || w === 'onder' ? [d.x, d.x + d.w] : [d.y, d.y + d.h]
      zet('douche', a0, a1, 0, Math.max(th, Math.min(H, 2.1)), 'douche')
      // inbouwnis in de achterwand van de douche
      if (ind.nis && w === 'boven') zet('douchenis', ind.nis.x, ind.nis.x + ind.nis.w, 1.0, Math.min(H - 0.05, 1.3))
    }
  }

  // keuken: onderkasten, werkblad, spatwand, koelkast
  const k = ind.aanrecht
  if (k) {
    const run = w === 'boven' ? k.boven : w === 'rechts' && k.rechts > 0 ? k.diep + k.rechts : 0
    if (run > 0) {
      const van = w === 'boven' && k.koelkast ? k.koelkast.x + k.koelkast.w : 0
      zet('kasten', van, run, 0, WERKBLAD)
      if (s.spatwand && a.spatwand?.hoogte > 0) zet('spatwand', van, run, WERKBLAD, WERKBLAD + a.spatwand.hoogte, 'spatwand')
      if (w === 'boven' && k.koelkast) zet('koelkast', k.koelkast.x, k.koelkast.x + k.koelkast.w, 0, 2.0, 'KK')
      if (w === 'boven' && k.vaatwasser) zet('vaatwasser', k.vaatwasser.x, k.vaatwasser.x + k.vaatwasser.w, 0.1, 0.82, 'VW')
      if (w === 'boven' && k.spoelbak) zet('spoelbak', k.spoelbak.x, k.spoelbak.x + k.spoelbak.w, WERKBLAD - 0.02, WERKBLAD + 0.02)
      if (w === 'boven' && k.kookplaat) zet('kookplaat', k.kookplaat.x, k.kookplaat.x + k.kookplaat.w, WERKBLAD - 0.01, WERKBLAD + 0.02)
    }
  }

  // sanitair en radiator
  for (const it of ind.items) {
    if (it.wand !== w) continue
    const a0 = it.mid - it.breedte / 2
    const a1 = it.mid + it.breedte / 2
    if (it.soort === 'voorzetwand') zet('voorzetwand', a0, a1, 0, 1.2, 'voorzetwand')
    else if (it.soort === 'toilet') zet('toilet', a0, a1, 0.18, 0.42, 'toilet')
    else if (it.soort === 'wastafel') zet('wastafel', a0, a1, 0.45, 0.88, 'wastafel')
    else if (it.soort === 'fontein') zet('fontein', a0, a1, 0.72, 0.85, 'fontein')
    else if (it.soort === 'bad') zet('bad', a0, a1, 0, 0.58, 'bad')
    else if (it.soort === 'radiator') zet('radiator', a0, a1, type === 'badkamer' ? 0.3 : 0.15, type === 'badkamer' ? 1.5 : 0.75, 'radiator')
  }

  // deuren en ramen
  for (const o of [...ind.deuren, ...ind.ramen]) {
    if (o.wand !== w) continue
    zet(o.soort, o.start, o.start + o.breedte, Math.max(0, o.vanafVloer), Math.max(0, o.vanafVloer) + Math.max(0.1, o.hoogte))
  }
  return { len, stukken: st, tegelhoogte: th }
}

