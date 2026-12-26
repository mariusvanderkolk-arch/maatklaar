import { describe, expect, it } from 'vitest'
import { nieuwProject, standaardAfmetingen } from './defaults'
import { demoOfferte, demoProject } from './demo'
import { voorbeeldPrijsBron } from './prices'
import { berekenAlles } from './useCalc'
import { heeftEigenMaten, indicatieTotaal, metVoorbeeldMaten, VOORBEELD_MATEN, zijnVoorbeeldMaten } from './voorbeeldMaten'
import type { ProjectType } from './types'

const types = Object.keys(VOORBEELD_MATEN) as ProjectType[]

describe('voorbeeldmaten invullen', () => {
  it('bestaat voor badkamer, toilet, keuken en vloer', () => {
    expect(types.sort()).toEqual(['badkamer', 'keuken', 'toilet', 'vloer'])
  })

  it.each(types)('%s: voorbeeldmaten zijn realistisch en geven oppervlakken en een prijs', (type) => {
    const p = metVoorbeeldMaten(nieuwProject({ type }))
    const a = p.afmetingen
    expect(a.lengte).toBeGreaterThan(0.8)
    expect(a.breedte).toBeGreaterThan(0.8)
    expect(a.lengte).toBeLessThan(10)
    expect(a.hoogte).toBeGreaterThanOrEqual(2.4)
    expect(a.hoogte).toBeLessThanOrEqual(2.8)
    expect(a.tegelhoogte).toBeLessThanOrEqual(a.hoogte)
    expect(a.openingen.length).toBeGreaterThan(0)
    const b = berekenAlles(p, voorbeeldPrijsBron, [])
    expect(b.oppervlakken.vloer).toBeGreaterThan(0)
    expect(indicatieTotaal(p, b)).toBeGreaterThan(0)
  })

  it.each(types)('%s: wijkt zichtbaar af van de beginwaarden, dus de knop doet iets', (type) => {
    const nieuw = nieuwProject({ type })
    expect(zijnVoorbeeldMaten(nieuw)).toBe(false)
    expect(heeftEigenMaten(nieuw)).toBe(false)
    const met = metVoorbeeldMaten(nieuw)
    expect(zijnVoorbeeldMaten(met)).toBe(true)
    expect(met.afmetingen.lengte).not.toBe(standaardAfmetingen(type).lengte)
  })

  it('laat klant, werkzaamheden, uurtarief en prijzen ongemoeid', () => {
    const p = nieuwProject({ type: 'badkamer', klant: 'Fam. Test', uurtarief: 61, naam: 'Mijn klus' })
    const m = metVoorbeeldMaten(p)
    expect(m.klant).toBe('Fam. Test')
    expect(m.naam).toBe('Mijn klus')
    expect(m.uurtarief).toBe(61)
    expect(m.scope).toEqual(p.scope)
    expect(m.id).toBe(p.id)
  })

  it('herkent eigen maten, zodat er eerst om bevestiging gevraagd wordt', () => {
    const p = nieuwProject({ type: 'badkamer' })
    const eigen = { ...p, afmetingen: { ...p.afmetingen, lengte: 3.17 } }
    expect(heeftEigenMaten(eigen)).toBe(true)
    expect(heeftEigenMaten(metVoorbeeldMaten(eigen))).toBe(false)
  })

  it('de voorbeeldbadkamer is dezelfde ruimte als in de demo (2,4 × 1,8 × 2,6 m)', () => {
    const d = demoProject().afmetingen
    const v = metVoorbeeldMaten(nieuwProject({ type: 'badkamer' })).afmetingen
    expect([v.lengte, v.breedte, v.hoogte, v.tegelhoogte]).toEqual([d.lengte, d.breedte, d.hoogte, d.tegelhoogte])
    expect(v.douche).toEqual(d.douche)
    expect(v.openingen.map((o) => [o.type, o.breedte, o.hoogte, o.vanafVloer])).toEqual(d.openingen.map((o) => [o.type, o.breedte, o.hoogte, o.vanafVloer]))
  })

  it('de prijsindicatie komt overeen met het totaal op de offerte', () => {
    const p = demoProject()
    const b = berekenAlles(p, voorbeeldPrijsBron, [])
    expect(indicatieTotaal(p, b)).toBe(demoOfferte().totaal)
    const metOnvoorzien = { ...p, onvoorzien: 10 }
    const b2 = berekenAlles(metOnvoorzien, voorbeeldPrijsBron, [])
    expect(indicatieTotaal(metOnvoorzien, b2)).toBeGreaterThan(indicatieTotaal(p, b))
  })
})
