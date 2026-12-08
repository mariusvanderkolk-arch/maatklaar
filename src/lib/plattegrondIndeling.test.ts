import { describe, expect, it } from 'vitest'
import { nieuwProject } from './defaults'
import { labelPlek, maakIndeling, rechthoekOverlap, vasteVlakken, deurZwaai, type PlanScope } from './plattegrondIndeling'
import type { Opening, ProjectType } from './types'

const deur = (breedte = 0.83): Opening => ({ id: `d${breedte}`, type: 'deur', breedte, hoogte: 2.11, vanafVloer: 0 })
const raam = (breedte = 0.6): Opening => ({ id: `r${breedte}`, type: 'raam', breedte, hoogte: 0.8, vanafVloer: 1.4 })
const maak = (type: ProjectType, scope: PlanScope, afm: Partial<ReturnType<typeof nieuwProject>['afmetingen']>) => {
  const p = nieuwProject({ type })
  return maakIndeling({ type, scope, afmetingen: { ...p.afmetingen, ...afm } })
}

describe('plattegrond-indeling', () => {
  it('volgt de ingevoerde maten en rekent het oppervlak uit', () => {
    const i = maak('badkamer', { inloopdouche: true, toilet: true, wastafelmeubel: true }, { lengte: 2.4, breedte: 1.8, openingen: [deur(), raam()] })
    expect(i.L).toBe(2.4)
    expect(i.B).toBe(1.8)
    expect(i.oppervlak).toBeCloseTo(4.32, 5)
  })

  it('zet standaard sanitair in een gangbare badkamer niet over elkaar heen', () => {
    for (const [L, B] of [[2.4, 1.8], [2.5, 2.0], [3.0, 2.2], [3.2, 2.4]]) {
      const i = maak('badkamer', { inloopdouche: true, toilet: true, wastafelmeubel: true }, { lengte: L, breedte: B, openingen: [deur(), raam()] })
      const v = vasteVlakken(i)
      expect(v.length).toBe(3)
      for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) expect(rechthoekOverlap(v[a].rect, v[b].rect), `${v[a].naam} × ${v[b].naam} in ${L}×${B}`).toBe(false)
    }
  })

  it('plaatst een ligbad en een nis alleen als ze gekozen zijn, zonder overlap in een ruime badkamer', () => {
    const zonder = maak('badkamer', { inloopdouche: true, toilet: true, wastafelmeubel: true }, { lengte: 3.2, breedte: 2.4, openingen: [deur()] })
    expect(zonder.items.some((x) => x.soort === 'bad')).toBe(false)
    expect(zonder.nis).toBeUndefined()
    const met = maak('badkamer', { inloopdouche: true, toilet: true, wastafelmeubel: true, bad: true, nis: true }, { lengte: 3.2, breedte: 2.4, openingen: [deur()] })
    expect(met.items.some((x) => x.soort === 'bad')).toBe(true)
    expect(met.nis).toBeDefined()
    // de nis zit in de wand achter de douche
    expect(met.nis!.y).toBeLessThan(0)
    expect(met.nis!.x).toBeGreaterThanOrEqual(met.douche!.x)
    const v = vasteVlakken(met)
    for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) expect(rechthoekOverlap(v[a].rect, v[b].rect), `${v[a].naam} × ${v[b].naam}`).toBe(false)
  })

  it('past de douche binnen de ruimte', () => {
    const i = maak('badkamer', { inloopdouche: true }, { lengte: 1.2, breedte: 1.0, douche: { breedte: 2, diepte: 3 }, openingen: [] })
    expect(i.douche!.x).toBeGreaterThanOrEqual(0)
    expect(i.douche!.x + i.douche!.w).toBeCloseTo(1.2, 5)
    expect(i.douche!.h).toBeLessThanOrEqual(1.0)
  })

  it('geeft elke deur en elk raam een eigen plek binnen de wand', () => {
    const i = maak('vloer', {}, { lengte: 5, breedte: 3.6, openingen: [deur(), deur(0.9), raam(1.4), raam(1.0), raam(0.6)] })
    expect(i.deuren).toHaveLength(2)
    expect(i.ramen).toHaveLength(3)
    for (const o of [...i.deuren, ...i.ramen]) {
      const len = o.wand === 'boven' || o.wand === 'onder' ? i.L : i.B
      expect(o.start).toBeGreaterThanOrEqual(0)
      expect(o.start + o.breedte).toBeLessThanOrEqual(len)
    }
    // openingen op dezelfde wand overlappen niet
    for (const w of ['boven', 'rechts', 'onder', 'links'] as const) {
      const rij = [...i.deuren, ...i.ramen].filter((o) => o.wand === w).sort((a, b) => a.start - b.start)
      for (let k = 1; k < rij.length; k++) expect(rij[k].start).toBeGreaterThanOrEqual(rij[k - 1].start + rij[k - 1].breedte - 1e-9)
    }
  })

  it('past te brede openingen aan zodat ze in de wand blijven', () => {
    const i = maak('toilet', { toilet: true }, { lengte: 1.3, breedte: 0.9, openingen: [deur(2.5)] })
    expect(i.deuren[0].breedte).toBeLessThanOrEqual(0.9)
  })

  it('maakt van het aanrecht een L als de werkblad-lengte langer is dan de wand', () => {
    const recht = maak('keuken', {}, { lengte: 4, breedte: 3, spatwand: { lengte: 3, hoogte: 0.6 }, openingen: [] })
    expect(recht.aanrecht!.boven).toBe(3)
    expect(recht.aanrecht!.rechts).toBe(0)
    const l = maak('keuken', {}, { lengte: 3.6, breedte: 3, spatwand: { lengte: 5, hoogte: 0.6 }, openingen: [] })
    expect(l.aanrecht!.boven).toBe(3.6)
    expect(l.aanrecht!.rechts).toBeCloseTo(5 - 3.6 + 0.6, 5)
    const geen = maak('keuken', {}, { lengte: 4, breedte: 3, spatwand: { lengte: 0, hoogte: 0 }, openingen: [] })
    expect(geen.aanrecht).toBeUndefined()
  })

  it('tekent een kookplaat alleen als apparatuur is gekozen en laat spoelbak en kookplaat niet overlappen', () => {
    const zonder = maak('keuken', {}, { lengte: 4, breedte: 3, spatwand: { lengte: 3, hoogte: 0.6 }, openingen: [] })
    expect(zonder.aanrecht!.spoelbak).toBeDefined()
    expect(zonder.aanrecht!.kookplaat).toBeUndefined()
    const met = maak('keuken', { apparatuur: true }, { lengte: 4, breedte: 3, spatwand: { lengte: 3, hoogte: 0.6 }, openingen: [] })
    expect(met.aanrecht!.kookplaat).toBeDefined()
    expect(rechthoekOverlap(met.aanrecht!.spoelbak!, met.aanrecht!.kookplaat!)).toBe(false)
  })

  it('zet het raam van een keuken boven de spoelbak', () => {
    const i = maak('keuken', {}, { lengte: 4, breedte: 3, spatwand: { lengte: 3, hoogte: 0.6 }, openingen: [deur(), raam(1.2)] })
    const r = i.ramen[0]
    expect(r.wand).toBe('boven')
    expect(r.start + r.breedte / 2).toBeCloseTo(i.aanrecht!.spoelbak!.x + i.aanrecht!.spoelbak!.w / 2, 5)
  })

  it('aanbouw: bestaande gevel boven, openingen in de nieuwe gevels en begrensde doorbraak', () => {
    const i = maak('aanbouw', {}, { lengte: 5, breedte: 3.5, openingen: [raam(1.2), raam(1.2), deur(0.9)], aanbouw: { doorbraak: 9, overstek: 0.3 } })
    expect(i.aanbouw!.doorbraak).toBe(5)
    expect(i.aanbouw!.overstek).toBe(0.3)
    expect([...i.deuren, ...i.ramen].every((o) => o.wand !== 'boven')).toBe(true)
  })

  it('zet het oppervlaktelabel op een vrije plek buiten sanitair en aanrecht', () => {
    const cases: [ProjectType, PlanScope, number, number][] = [
      ['badkamer', { inloopdouche: true, toilet: true, wastafelmeubel: true }, 2.4, 1.8],
      ['badkamer', { inloopdouche: true, toilet: true, wastafelmeubel: true, bad: true }, 3.2, 2.4],
      ['toilet', { toilet: true, fontein: true }, 1.3, 0.9],
      ['keuken', { spatwand: true, apparatuur: true }, 3.6, 3],
    ]
    for (const [type, scope, L, B] of cases) {
      const i = maak(type, scope, { lengte: L, breedte: B, spatwand: { lengte: 5, hoogte: 0.6 }, openingen: [deur()] })
      const S = 260 / Math.max(L, B)
      const bw = 66 / S
      const bh = 36 / S
      const p = labelPlek(i, bw, bh)
      expect(p.vrij, `${type} ${L}×${B}`).toBe(true)
      const doos = { x: p.x - bw / 2, y: p.y - bh / 2, w: bw, h: bh }
      for (const v of vasteVlakken(i)) expect(rechthoekOverlap(doos, v.rect, 0), `${type}: label × ${v.naam}`).toBe(false)
      // en binnen de ruimte
      expect(doos.x).toBeGreaterThanOrEqual(0)
      expect(doos.x + doos.w).toBeLessThanOrEqual(L)
      expect(doos.y).toBeGreaterThanOrEqual(0)
      expect(doos.y + doos.h).toBeLessThanOrEqual(B)
    }
  })

  it('laat een deur de ruimte in zwaaien', () => {
    const z = deurZwaai({ wand: 'onder', start: 0.25, breedte: 0.83, scharnier: 'begin' }, 2.4, 1.8)
    expect(z).toEqual({ x: 0.25, y: 1.8 - 0.83, w: 0.83, h: 0.83 })
  })

  it('geeft geen NaN bij nul- of rommelmaten', () => {
    const i = maak('badkamer', { inloopdouche: true, toilet: true, wastafelmeubel: true }, { lengte: 0, breedte: NaN as unknown as number, openingen: [deur(0)] })
    expect(Number.isFinite(i.L) && Number.isFinite(i.B) && Number.isFinite(i.oppervlak)).toBe(true)
    for (const v of vasteVlakken(i)) expect(Object.values(v.rect).every(Number.isFinite)).toBe(true)
  })
})
