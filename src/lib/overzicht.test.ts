import { describe, expect, it } from 'vitest'
import type { Factuur, FactuurRegel } from './factuur'
import { margeAandeel, maakOverzicht, maandNaam, projectCijfers, somMaanden, type ProjectCijfers } from './overzicht'
import { nieuwProject } from './defaults'
import { berekenAlles } from './useCalc'
import { voorbeeldPrijsBron } from './prices'

const regel = (excl: number, btw: 21 | 9 = 21): FactuurRegel => ({ id: `r${excl}`, soort: 'materiaal', omschrijving: 'Werk', detail: '', excl, btw })
const f = (o: Partial<Factuur> = {}): Factuur => ({
  id: 'f1', nummer: 'F-1', projectId: 'p1', offerteNummer: 'OF-1', datum: '2026-10-05', vervaldatum: '2026-10-19', status: 'verzonden',
  bedrijf: {}, klant: 'Jansen', adres: '', project: 'Badkamer', regels: [regel(1000)], notitie: '', aangemaakt: 0, ...o,
})
const cijfers = new Map<string, ProjectCijfers>([['p1', { verdiensten: 400, omzet: 2000 }]])
const NU = '2026-12-08'

describe('maakOverzicht', () => {
  it('telt omzet excl. btw per factuurmaand en slaat concepten over', () => {
    const o = maakOverzicht([f({ status: 'betaald', betaaldOp: '2026-10-12' }), f({ id: 'f2', datum: '2026-11-03', vervaldatum: '2026-12-20', regels: [regel(500)] }), f({ id: 'f3', status: 'concept', datum: '2026-11-04', regels: [regel(9999)] })], cijfers, NU)
    expect(o.maanden.map((m) => [m.maand, m.omzet])).toEqual([['2026-11', 500], ['2026-10', 1000]])
  })
  it('zet ontvangen in de maand van betaling (incl. btw), niet van de factuur', () => {
    const o = maakOverzicht([f({ status: 'betaald', betaaldOp: '2026-11-02' })], cijfers, NU)
    const okt = o.maanden.find((m) => m.maand === '2026-10')!
    const nov = o.maanden.find((m) => m.maand === '2026-11')!
    expect(okt.ontvangen).toBe(0)
    expect(nov.ontvangen).toBe(1210)
    expect(okt.open).toBe(0)
  })
  it('splitst openstaand en te laat; per klant gegroepeerd', () => {
    const o = maakOverzicht(
      [f({ id: 'a', klant: 'Jansen' }), f({ id: 'b', klant: 'jansen', vervaldatum: '2027-01-01', regels: [regel(100)] }), f({ id: 'c', klant: 'Bakker', datum: '2026-12-01', vervaldatum: '2026-12-15', regels: [regel(200)] })],
      cijfers,
      NU,
    )
    expect(o.open).toBe(1210 + 121 + 242)
    expect(o.teLaat).toBe(1210)
    expect(o.aantalTeLaat).toBe(1)
    expect(o.openPerKlant.map((k) => [k.klant, k.bedrag, k.teLaat])).toEqual([['Jansen', 1331, 1210], ['Bakker', 242, 0]])
  })
  it('btw verlegd telt zonder btw mee in open bedrag', () => {
    const o = maakOverzicht([f({ btwVerlegd: true })], cijfers, NU)
    expect(o.open).toBe(1000)
  })
  it('creditnota trekt omzet en marge af', () => {
    const o = maakOverzicht([f({ regels: [regel(2000)] }), f({ id: 'c', nummer: 'C-1', datum: '2026-11-10', regels: [regel(-1000)], creditVan: 'F-1', status: 'betaald', betaaldOp: '2026-11-10' })], cijfers, NU)
    const nov = o.maanden.find((m) => m.maand === '2026-11')!
    expect(nov.omzet).toBe(-1000)
    expect(nov.marge).toBe(-200)
    expect(somMaanden(o.maanden)).toMatchObject({ omzet: 1000, marge: 200 })
  })
  it('marge volgt het gefactureerde deel van het project', () => {
    const o = maakOverzicht([f({ regels: [regel(500)] }), f({ id: 'f2', datum: '2026-11-03', regels: [regel(1500)] })], cijfers, NU)
    expect(o.maanden.map((m) => [m.maand, m.marge])).toEqual([['2026-11', 300], ['2026-10', 100]])
  })
  it('telt de marge van een project nooit vaker dan één keer, ook als er meer is gefactureerd dan de offerte', () => {
    const o = maakOverzicht([f({ regels: [regel(2000)] }), f({ id: 'f2', datum: '2026-11-03', regels: [regel(2000)] })], cijfers, NU)
    expect(somMaanden(o.maanden).marge).toBe(400)
    expect(o.maanden.map((m) => [m.maand, m.marge])).toEqual([['2026-11', 0], ['2026-10', 400]])
  })
  it('zonder cijfers voor het project: omzet maar geen marge', () => {
    expect(maakOverzicht([f({ projectId: 'weg' })], cijfers, NU).maanden[0]).toMatchObject({ omzet: 1000, marge: 0 })
  })
  it('lege invoer', () => {
    expect(maakOverzicht([], new Map(), NU)).toEqual({ maanden: [], open: 0, teLaat: 0, aantalTeLaat: 0, openPerKlant: [] })
  })
})

describe('hulpfuncties', () => {
  it('margeAandeel is begrensd', () => {
    expect(margeAandeel(1000, { verdiensten: 1, omzet: 500 })).toBe(1)
    expect(margeAandeel(-5000, { verdiensten: 1, omzet: 500 })).toBe(0)
    expect(margeAandeel(100, { verdiensten: 1, omzet: 0 })).toBe(0)
    expect(margeAandeel(100, undefined)).toBe(0)
  })
  it('maandNaam', () => {
    expect(maandNaam('2026-03')).toBe('maart 2026')
    expect(maandNaam('2026-12')).toBe('december 2026')
  })
  it('projectCijfers rekent verdiensten en omzet excl. btw uit de berekening', () => {
    const p = nieuwProject({ type: 'badkamer', marge: 20 })
    const b = berekenAlles(p, voorbeeldPrijsBron, [])
    const c = projectCijfers(p, b)
    expect(c.omzet).toBeGreaterThan(c.verdiensten)
    expect(c.verdiensten).toBeGreaterThan(0)
    expect(projectCijfers({ ...p, marge: 0, offerte: { metArbeid: false } as never }, b).verdiensten).toBe(0)
  })
})
