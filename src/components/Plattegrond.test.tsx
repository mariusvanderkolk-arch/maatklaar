import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Plattegrond } from './Plattegrond'
import { OntwerpPlan } from './ontwerp/OntwerpPlan'
import { HuisIllustratie } from './HuisIllustratie'
import { nieuwProject } from '../lib/defaults'
import { kamerVan, leegOntwerp, voorstelIndeling } from '../lib/ontwerp/model'
import { nieuweSchilderKamer } from '../lib/schilderplan'
import type { Opening, ProjectType, Scope } from '../lib/types'

const deur = (b = 0.83): Opening => ({ id: 'd', type: 'deur', breedte: b, hoogte: 2.11, vanafVloer: 0 })
const raam = (b = 0.6): Opening => ({ id: 'r', type: 'raam', breedte: b, hoogte: 0.8, vanafVloer: 1.4 })
const render = (type: ProjectType, scope: Partial<Scope>, afm: Record<string, unknown>, extra: Record<string, unknown> = {}) => {
  const p = nieuwProject({ type })
  return renderToStaticMarkup(createElement(Plattegrond, { type, scope: { ...p.scope, ...scope }, afmetingen: { ...p.afmetingen, ...afm } as typeof p.afmetingen, ...extra }))
}

describe('Plattegrond', () => {
  it('toont de maten in meters, het oppervlak, een schaalbalk en de ruimtenaam', () => {
    const html = render('badkamer', { inloopdouche: true, toilet: true, wastafelmeubel: true }, { lengte: 2.4, breedte: 1.8, openingen: [deur(), raam()] })
    expect(html).toContain('aria-label="Plattegrond 2,4 bij 1,8 meter"')
    expect(html).toContain('2,4 m')
    expect(html).toContain('1,8 m')
    expect(html).toContain('4,3 m²')
    expect(html).toContain('BADKAMER')
    expect(html).toContain('>1 m<')
    expect(html).toContain('DOUCHE')
  })

  it('tekent alleen wat gekozen is: geen douche, bad of nis zonder werkzaamheid', () => {
    const kaal = render('badkamer', { inloopdouche: false, toilet: false, wastafelmeubel: false, bad: false, nis: false }, { lengte: 2.4, breedte: 1.8, openingen: [deur()] })
    expect(kaal).not.toContain('DOUCHE')
    const bad = render('badkamer', { inloopdouche: true, bad: true, nis: true, toilet: false, wastafelmeubel: false }, { lengte: 3.2, breedte: 2.4, openingen: [deur()] })
    expect(bad).toContain('DOUCHE')
    expect(bad.length).toBeGreaterThan(kaal.length)
  })

  it('past het raster en de hint aan op de gekozen vloertegel', () => {
    const tegel = { lengte: 80, breedte: 40, m2PerDoos: 1.28, dikte: 10, voeg: 3 }
    const html = render('vloer', { vloertegels: true, legvloer: false }, { lengte: 5, breedte: 3.6, openingen: [deur()] }, { vloertegel: tegel })
    expect(html).toContain('tegel 80 × 40 cm')
    expect(html).toContain('VLOER')
    expect(html).not.toContain('KLIKVLOER')
  })

  it('toont klikvloer met plankenhint en plint alleen als plinten gekozen zijn', () => {
    const zonder = render('vloer', { legvloer: true, plinten: false }, { lengte: 5, breedte: 3.6, openingen: [deur()] })
    const met = render('vloer', { legvloer: true, plinten: true }, { lengte: 5, breedte: 3.6, openingen: [deur()] })
    expect(zonder).toContain('KLIKVLOER')
    expect(zonder).toContain('planken ca. 1,2 × 0,2 m')
    expect(zonder).not.toContain('#C98A00" stroke-width="2.4"')
    expect(met).toContain('stroke="#C98A00" stroke-width="4.8"')
  })

  it('keuken: aanrechtlengte en spatwand in de tekening', () => {
    const html = render('keuken', { spatwand: true, apparatuur: true }, { lengte: 3.6, breedte: 3, spatwand: { lengte: 5, hoogte: 0.6 }, openingen: [deur(), raam(1.2)] })
    expect(html).toContain('aanrecht 5 m · spatwand')
    expect(html).toContain('KEUKEN')
    const zonder = render('keuken', { spatwand: false }, { lengte: 3.6, breedte: 3, spatwand: { lengte: 3, hoogte: 0.6 }, openingen: [deur()] })
    expect(zonder).toContain('aanrecht 3 m')
    expect(zonder).not.toContain('spatwand')
  })

  it('aanbouw: bestaande woning, doorbraak en dakoverstek met de ingevoerde maten', () => {
    const html = render('aanbouw', {}, { lengte: 5, breedte: 3.5, openingen: [raam(1.2), deur(0.9)], aanbouw: { doorbraak: 3, overstek: 0.3 } })
    expect(html).toContain('BESTAANDE WONING')
    expect(html).toContain('doorbraak 3 m')
    expect(html).toContain('dakoverstek 0,3 m')
    expect(html).toContain('AANBOUW')
    expect(html).toContain('17,5 m²')
  })

  it('schilderplattegrond: letters, kleurcodes en selectie blijven bruikbaar', () => {
    const k = nieuweSchilderKamer('k1', 'Woonkamer', 4.2, 3.4, 2.6)
    k.wanden[0].kleur = { waaier: 'ral', code: 'RAL 9010', naam: 'Zuiver wit', hex: '#f8f6ef' }
    k.wanden[3].schilderen = false
    const p = nieuwProject({ type: 'schilderwerk' })
    const html = renderToStaticMarkup(createElement(Plattegrond, { type: 'schilderwerk', scope: {}, afmetingen: { ...p.afmetingen, lengte: 4.2, breedte: 3.4, openingen: [] }, schilderWanden: k.wanden, geselecteerdeWand: 'boven', onWand: () => {} }))
    expect(html).toContain('role="group"')
    expect(html).toContain('A · RAL 9010')
    expect(html).toContain('D · niet schilderen')
    expect(html).toContain('Plafond ·')
    expect(html.match(/role="button"/g)).toHaveLength(5)
    expect(html).toContain('stroke="#FFC41F" stroke-width="4"')
  })

  it('geeft bij nul of ontbrekende maten nooit NaN in de tekening', () => {
    const html = render('badkamer', { inloopdouche: true, toilet: true }, { lengte: 0, breedte: Number.NaN, openingen: [deur(0)] })
    expect(html).not.toContain('NaN')
    expect(html).not.toContain('Infinity')
  })

  it('noemt geen Slimmer Wonen en bevat geen prijzen', () => {
    const html = render('badkamer', { inloopdouche: true }, { lengte: 2.4, breedte: 1.8, openingen: [deur()] }) + renderToStaticMarkup(createElement(HuisIllustratie))
    expect(html.toLowerCase()).not.toContain('slimmer')
    expect(html).not.toContain('€')
  })
})

describe('OntwerpPlan (offerte en PNG)', () => {
  const p = nieuwProject({ type: 'badkamer' })
  const kamer = kamerVan({ ...p, afmetingen: { ...p.afmetingen, lengte: 3.2, breedte: 2.4 } })
  const ontwerp = { ...leegOntwerp('badkamer'), items: voorstelIndeling({ ...p, afmetingen: { ...p.afmetingen, lengte: 3.2, breedte: 2.4 } }, (() => { let n = 0; return () => `i${n++}` })()) }

  it('toont maatlijnen, schaalbalk en een oppervlaktelabel in de offerte', () => {
    const html = renderToStaticMarkup(createElement(OntwerpPlan, { kamer, ontwerp }))
    expect(html).toContain('320 cm')
    expect(html).toContain('240 cm')
    expect(html).toContain('7,7 m²')
    expect(html).toContain('>1 m<')
  })

  it('toont in de editor geen schaalbalk en geen label dat tussen de onderdelen schuift', () => {
    const html = renderToStaticMarkup(createElement(OntwerpPlan, { kamer, ontwerp, interactief: true }))
    expect(html).not.toContain('>1 m<')
    expect(html).toContain('data-ui')
  })

  it('laat de maatlijn zonder maten weg', () => {
    const html = renderToStaticMarkup(createElement(OntwerpPlan, { kamer, ontwerp, toonMaten: false }))
    expect(html).not.toContain('320 cm')
    expect(html).not.toContain('>1 m<')
  })
})
