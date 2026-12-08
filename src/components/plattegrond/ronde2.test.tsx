import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Plattegrond } from '../Plattegrond'
import { PlanSectie } from './PlanSectie'
import { WandAanzichten } from './WandAanzichten'
import { VoorNaSlider } from '../marketing/VoorNaSlider'
import { OfferteDocument } from '../OfferteDocument'
import { nieuwProject } from '../../lib/defaults'
import { planVoorOfferte } from '../../lib/planOfferte'
import type { OfferteData } from '../../lib/offerte'
import type { Afmetingen, Opening, Project } from '../../lib/types'

const deur: Opening = { id: 'd1', type: 'deur', breedte: 0.83, hoogte: 2.11, vanafVloer: 0 }
const bad = (over: Partial<Afmetingen> = {}, scope: Record<string, boolean> = {}): Project => {
  const p = nieuwProject({ type: 'badkamer' })
  return { ...p, scope: { ...p.scope, inloopdouche: true, toilet: true, wastafelmeubel: true, wandtegels: true, ...scope }, afmetingen: { ...p.afmetingen, lengte: 2.8, breedte: 2.2, openingen: [deur], ...over } }
}
const plan = (p: Project, extra: Record<string, unknown> = {}) =>
  renderToStaticMarkup(createElement(Plattegrond, { type: p.type, scope: p.scope, afmetingen: p.afmetingen, ...extra }))
const d = (pl?: OfferteData['pl']): OfferteData => ({
  v: 1, nr: '2026-041', datum: '2026-12-08', geldigTot: '2027-01-07', bedrijf: { naam: 'Testbedrijf' }, klant: 'Fam. Jansen', adres: 'Kerkstraat 1', project: 'Badkamer', ruimte: 'Badkamer', maten: '', werk: [], opp: [],
  mat: [], matTotaal: 0, arb: [], tarief: 0, arbTotaal: 0, totaal: 0, notities: '', betaaltermijn: '', prijsTekst: '', ...(pl ? { pl } : {}),
})

describe('plattegrond ronde 2', () => {
  it('sleepmodus: sleepbare onderdelen, raster en geen aanraak-scroll', () => {
    const html = plan(bad(), { bewerkbaar: true, posities: {} })
    expect(html).toContain('data-sleep="toilet"')
    expect(html).toContain('data-sleep="o:d1"')
    expect(html).toContain('data-sleep="douche"')
    expect(html).toContain('touch-action:none')
    expect(plan(bad())).not.toContain('data-sleep=')
  })
  it('tekent radiator, voorzetwand en koelkast', () => {
    const html = plan(bad({}, { radiator: true, voorzetwand: true }))
    expect(html).toContain('data-onderdeel="radiator"')
    expect(html).toContain('data-onderdeel="voorzetwand"')
    const k = nieuwProject({ type: 'keuken' })
    const keuken = renderToStaticMarkup(createElement(Plattegrond, { type: 'keuken', scope: { ...k.scope, spatwand: true, apparatuur: true }, afmetingen: { ...k.afmetingen, lengte: 4.2, breedte: 3.2, spatwand: { lengte: 3.6, hoogte: 0.6 } } }))
    expect(keuken).toContain('>KK<')
  })
  it('L-vorm: zes hoekpunten en de maat van de uitsparing', () => {
    const html = plan(bad({ vorm: { soort: 'L', hoek: 'rb', a: 1, b: 0.8 } }))
    const pad = html.match(/<clipPath id="vloer-[^"]*"><path d="([^"]+)"/)![1]
    expect(pad.match(/L/g)).toHaveLength(5)
    expect(html).toContain('0,8 m')
    expect(html).toContain('5,4 m²')
  })
  it('op schaal afdrukken zet de maat in millimeters', () => {
    const html = plan(bad(), { afdrukSchaal: 50 })
    expect(html).toMatch(/width="\d+(\.\d+)?mm"/)
  })
  it('wandaanzichten: vier wanden met tegelhoogte', () => {
    const p = bad({ tegelhoogte: 2.1, hoogte: 2.6 })
    const html = renderToStaticMarkup(createElement(WandAanzichten, { afmetingen: p.afmetingen, scope: p.scope, type: 'badkamer' }))
    expect(html.match(/aria-label="Wandaanzicht/g)).toHaveLength(4)
    expect(html).toContain('tegels 2,1 m')
  })
  it('bijlage op de offerte: titelblok met schaal, plattegrond en aanzichten', () => {
    const pl = planVoorOfferte(bad())!
    const html = renderToStaticMarkup(createElement(PlanSectie, { pl, d: d(pl) }))
    expect(html).toContain('data-testid="titelblok"')
    expect(html).toMatch(/1:(20|25|50|100|200|500) \(A4, afdrukken op 100%\)/)
    expect(html).toContain('Fam. Jansen')
    expect(html).toContain('8 december 2026')
    expect(html).toContain('Wandaanzichten')
    const doc = renderToStaticMarkup(createElement(OfferteDocument, { d: d(pl) }))
    expect(doc).toContain('data-testid="plan-bijlage"')
    expect(renderToStaticMarkup(createElement(OfferteDocument, { d: d() }))).not.toContain('plan-bijlage')
  })
  it('voor/na-slider is te bedienen met een schuifregelaar', () => {
    const html = renderToStaticMarkup(createElement(VoorNaSlider))
    expect(html).toContain('type="range"')
    expect(html).toContain('Schuif tussen kladje en plattegrond')
    expect(html).toContain('Illustratie')
  })
})
