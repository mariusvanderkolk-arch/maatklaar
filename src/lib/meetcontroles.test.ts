import { describe, expect, it } from 'vitest'
import { nieuwProject } from './defaults'
import { legeScope } from './ruimtes'
import { meetMeldingen } from './meetcontroles'
import type { Project, ScopeKey } from './types'

function project(velden: Partial<Project> = {}, scopeAan: ScopeKey[] = []): Project {
  const p = nieuwProject({ type: 'badkamer', ...velden })
  p.scope = legeScope()
  for (const k of scopeAan) p.scope[k] = true
  return p
}
const ids = (p: Project) => meetMeldingen(p).map((m) => m.id)

describe('meetcontroles', () => {
  it('standaard badkamer geeft geen meldingen', () => {
    expect(meetMeldingen(nieuwProject({ type: 'badkamer' }))).toEqual([])
  })

  it('bad langer dan de ruimte is rood, met maten in de tekst', () => {
    const p = project({ afmetingen: { ...nieuwProject().afmetingen, lengte: 1.6, breedte: 1.4 } }, ['bad'])
    const m = meetMeldingen(p).find((x) => x.id.startsWith('meet-bad-te-lang'))
    expect(m?.ernst).toBe('rood')
    expect(m?.tekst).toContain('170 cm')
    expect(m?.tekst).toContain('160 cm')
  })

  it('douchezone groter dan de ruimte is rood', () => {
    const basis = nieuwProject().afmetingen
    const p = project({ afmetingen: { ...basis, lengte: 1.6, breedte: 1.4, douche: { breedte: 1.8, diepte: 1.0 } } }, ['inloopdouche'])
    expect(ids(p).some((id) => id.startsWith('meet-douche-te-groot'))).toBe(true)
  })

  it('plafond lager dan douchewand en tegelhoogte boven plafond zijn rood', () => {
    const basis = nieuwProject().afmetingen
    const p = project({ afmetingen: { ...basis, hoogte: 1.95, tegelhoogte: 2.6 } }, ['inloopdouche', 'wandtegels'])
    const meldingen = meetMeldingen(p)
    expect(meldingen.find((m) => m.id.startsWith('meet-plafond-douche'))?.tekst).toContain('195 cm')
    expect(meldingen.find((m) => m.id.startsWith('meet-tegelhoogte'))?.ernst).toBe('rood')
  })

  it('overlappende objecten na verslepen geven een gele melding', () => {
    // toilet en wastafel allebei midden onderwand
    const p = project({ plattegrond: { pos: { toilet: { w: 'onder', p: 1.25 }, wastafel: { w: 'onder', p: 1.25 } } } }, ['toilet', 'wastafelmeubel'])
    const m = meetMeldingen(p).find((x) => x.id.startsWith('meet-overlap'))
    expect(m?.ernst).toBe('geel')
    expect(m?.tekst).toContain('overlappen elkaar')
  })

  it('deur die tegen het toilet draait geeft een gele melding', () => {
    const basis = nieuwProject().afmetingen
    const p = project(
      {
        afmetingen: { ...basis, lengte: 2.0, breedte: 1.6 },
        plattegrond: { pos: { toilet: { w: 'onder', p: 0.8 }, [`o:${basis.openingen[0].id}`]: { w: 'onder', p: 0.55, s: 'begin' } } },
      },
      ['toilet'],
    )
    const m = meetMeldingen(p).find((x) => x.id.startsWith('meet-deur'))
    expect(m?.ernst).toBe('geel')
    expect(m?.tekst).toContain('draait tegen het toilet')
  })

  it('krappe loopruimte voor het toilet is geel, met de vrije maat', () => {
    const basis = nieuwProject().afmetingen
    // toilet tegen linkerwand (diepte 65 cm), ruimte 1,05 m lang: 40 cm vrij ervoor
    const p = project({ afmetingen: { ...basis, lengte: 1.05, breedte: 1.6 } }, ['toilet'])
    const m = meetMeldingen(p).find((x) => x.id.startsWith('meet-loopruimte-toilet'))
    expect(m?.ernst).toBe('geel')
    expect(m?.tekst).toContain('40 cm')
  })

  it('"Klopt zo" verbergt de melding; veranderde maat brengt hem terug', () => {
    const basis = nieuwProject().afmetingen
    const p = project({ afmetingen: { ...basis, lengte: 1.6, breedte: 1.4 } }, ['bad'])
    const id = meetMeldingen(p)[0].id
    p.offerte = { meetKloptZo: [id] }
    expect(ids(p)).not.toContain(id)
    p.afmetingen = { ...p.afmetingen, lengte: 1.5 }
    expect(meetMeldingen(p).some((m) => m.id.startsWith('meet-bad-te-lang'))).toBe(true)
  })

  it('rood staat vóór geel en ongeldige maten geven niets', () => {
    const basis = nieuwProject().afmetingen
    const p = project({ afmetingen: { ...basis, lengte: 1.05, breedte: 1.4, hoogte: 1.9 } }, ['bad', 'toilet', 'inloopdouche'])
    const meldingen = meetMeldingen(p)
    expect(meldingen[0].ernst).toBe('rood')
    expect(meetMeldingen(project({ afmetingen: { ...basis, lengte: 0, breedte: 0 } }, ['bad']))).toEqual([])
  })
})
