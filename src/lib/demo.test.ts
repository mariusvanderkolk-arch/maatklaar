import { describe, expect, it, vi } from 'vitest'
import { opslag } from './veiligeOpslag'
import { DEMO_BEDRIJF, demoOfferte, demoProject } from './demo'
import { proefProject } from './proefProject'
import { berekenAlles } from './useCalc'
import { voorbeeldPrijsBron } from './prices'
import { maakOfferteData } from './offerteMaken'

describe('demo', () => {
  it('realistische middenklasse badkamer', () => {
    const d = demoOfferte(Date.parse('2026-10-20'))
    expect(d.totaal).toBeGreaterThan(9000)
    expect(d.totaal).toBeLessThan(16000)
    expect(d.bedrijf.naam).toMatch(/Voorbeeld/)
    expect(JSON.stringify(d)).not.toMatch(/marius|maatklaar pro|abonnement/i)
  })
  it('homepage-voorbeeld en proefroute komen op hetzelfde totaal uit (testerroute-fix)', () => {
    const d = demoOfferte(Date.parse('2026-12-26'))
    expect(d.matTotaal).toBe(5243.37)
    expect(d.arbTotaal).toBe(5365)
    expect(d.onv).toEqual([5, 530.42])
    expect(d.totaal).toBe(11138.79)
    const proef = proefProject(Date.parse('2026-12-26'))
    const proefOfferte = maakOfferteData(proef, berekenAlles(proef, voorbeeldPrijsBron, []), DEMO_BEDRIJF, (x) => x)
    expect(proefOfferte.totaal).toBe(d.totaal)
  })
  it('raakt de opslag niet', () => {
    const spy = vi.spyOn(opslag, 'setItem')
    demoProject(); demoOfferte()
    expect(spy).not.toHaveBeenCalled()
  })
})

describe('demo-route', () => {
  it('parse en pad', async () => {
    const { parse } = await import('./router')
    const { padVoor } = await import('./analytics')
    expect(parse('#/demo')).toEqual({ naam: 'demo', stap: 'maten' })
    expect(parse('#/demo/klant')).toEqual({ naam: 'demo', stap: 'klant' })
    expect(parse('#/demo/onzin')).toEqual({ naam: 'demo', stap: 'maten' })
    expect(padVoor({ naam: 'demo', stap: 'klaar' })).toBe('/demo/klaar')
  })
})
