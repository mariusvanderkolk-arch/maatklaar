import { describe, expect, it } from 'vitest'
import { maakOfferteData, ARBEID9_TEKST } from './offerteMaken'
import { standaardBedrijf } from './bedrijf'
import { nieuwProject } from './defaults'
import { berekenAlles } from './useCalc'
import { voorbeeldPrijsBron } from './prices'
import { offerteBtwTekst } from './offerte'
import { factuurBtw, maakFactuur } from './factuur'

const bouw = (patch: Record<string, unknown> = {}, offerte: Record<string, unknown> = {}) => {
  const p = { ...nieuwProject({ type: 'badkamer' }), uurtarief: 50, ...patch, offerte: { nummer: 'OF-1', datum: '2026-12-01', ...offerte } }
  const b = berekenAlles(p, voorbeeldPrijsBron, [])
  return { p, d: maakOfferteData(p, b, { ...standaardBedrijf(), naam: 'X', voorwaarden: 'AVA 2013 is van toepassing.' }, (i) => i) }
}

describe('offerte: 9% btw op arbeid (woning ouder dan 2 jaar)', () => {
  it('zonder vlag: alles 21%, geen tarievenblok (oude offertes veranderen niet)', () => {
    const { d } = bouw()
    expect(d.tarieven).toBeUndefined()
    expect(offerteBtwTekst(d)).toBe('incl. 21% btw')
    expect(d.aannames ?? '').not.toContain('9% btw')
  })
  it('met vlag: arbeid 9%, materialen 21%, aanname en label op de arbeidsregels', () => {
    const { d } = bouw({ arbeid9: true })
    expect(d.tarieven!.arb.every((t) => t === 9)).toBe(true)
    expect(d.tarieven!.mat.every((t) => t === 21)).toBe(true)
    expect(d.arb.length).toBeGreaterThan(0)
    expect(d.arb.every(([o]) => o.endsWith('· 9% btw'))).toBe(true)
    expect(offerteBtwTekst(d)).toBe('incl. 9% en 21% btw (per regel vermeld)')
    expect(d.aannames).toContain(ARBEID9_TEKST)
  })
  it('zonder arbeid op de offerte geldt de vlag niet', () => {
    const { d } = bouw({ arbeid9: true }, { metArbeid: false })
    expect(d.tarieven).toBeUndefined()
    expect(d.arb).toEqual([])
  })
  it('de factuur uit zo\'n offerte rekent arbeid met 9% over het bedrag excl.', () => {
    const { d } = bouw({ arbeid9: true })
    const f = maakFactuur(d, { id: 'f', nummer: 'F-1', projectId: 'p', datum: '2026-12-01', betaalDagen: 14, nu: 0, uid: (() => { let i = 0; return () => `u${++i}` })() })
    const arb = f.regels.filter((r) => r.soort === 'arbeid')
    expect(arb.length).toBeGreaterThan(0)
    expect(arb.every((r) => r.btw === 9)).toBe(true)
    // totaal incl. op de factuur = totaal op de offerte (op een cent na per regel afgerond)
    expect(Math.abs(factuurBtw(f).totaalIncl - d.totaal)).toBeLessThan(0.1 * f.regels.length)
  })
})

describe('offerte: prijssoort, uitvoering en voorwaarden', () => {
  it('standaard een indicatieve raming', () => {
    const { d } = bouw()
    expect(d.prijsSoort).toBeUndefined()
    expect(d.uitvoering).toBeUndefined()
  })
  it('richt- en vaste prijs en uitvoering komen mee, voorwaarden komen uit de bedrijfsgegevens', () => {
    expect(bouw({}, { prijsSoort: 'richt' }).d.prijsSoort).toBe('richt')
    const { d } = bouw({}, { prijsSoort: 'vast', uitvoering: '  Start week 12, 5 werkdagen ' })
    expect(d.prijsSoort).toBe('vast')
    expect(d.uitvoering).toBe('Start week 12, 5 werkdagen')
    expect(d.voorwaarden).toBe('AVA 2013 is van toepassing.')
  })
})
