import { describe, expect, it } from 'vitest'
import { nieuwProject } from './defaults'
import { metVoorbeeldMaten } from './voorbeeldMaten'
import { berekenAlles } from './useCalc'
import { voorbeeldPrijsBron } from './prices'
import { standaardBedrijf } from './bedrijf'
import { maakOfferteData } from './offerteMaken'
import { codeerOfferte, decodeerOfferte, offerteBtwSpecificatie } from './offerte'
import { pasInspraakToe, regelParser } from './inspraak'
import { afwerkingVan, vlakBtw } from './afwerking'
import { bestaandProefProject, proefProject } from './proefProject'
import { WAAIERS } from './schilderplan'

/** Tester-route als vreemde vakman: project → maten → berekening → offerte → deel-link. */
describe('tester-route badkamer', () => {
  it('loopt van voorbeeldmaten tot een deelbare offerte met totaal', () => {
    const p = { ...metVoorbeeldMaten(nieuwProject({ type: 'badkamer' })), klant: 'Jansen', marge: 15 }
    const b = berekenAlles(p, voorbeeldPrijsBron, [])
    expect(b.materialen.length).toBeGreaterThan(5)
    expect(b.inkoop.totaal).toBeGreaterThan(0)
    const d = maakOfferteData(p, b, standaardBedrijf(), (s) => s)
    expect(d.totaal).toBeGreaterThan(0)
    expect(d.mat.length).toBeGreaterThan(0)
    const terug = decodeerOfferte(codeerOfferte(d))
    expect(terug.totaal).toBe(d.totaal)
    expect(terug.klant).toBe('Jansen')
  })
  it('proefknop stapelt geen projecten: onaangeroerd proefproject wordt hergebruikt', () => {
    const p = proefProject(1_700_000_000_000)
    expect(p.voorbeeldId).toBe('proef')
    expect(bestaandProefProject([p])?.id).toBe(p.id)
    expect(bestaandProefProject([{ ...p, klant: 'Jansen' }])).toBeUndefined()
    expect(bestaandProefProject([])).toBeUndefined()
  })
})

describe('tester-route schilderwerk', () => {
  it('inspreken zet sauswerk aan, btw 9% per regel en offerte klopt', () => {
    const basis = nieuwProject({ type: 'schilderwerk' })
    const p0 = pasInspraakToe(basis, regelParser('schilderwerk slaapkamer 3 bij 4'))
    expect(p0.type).toBe('schilderwerk')
    expect(p0.scope.sauswerk).toBe(true)
    expect(p0.scope.stucwerk).toBeFalsy()
    const p = {
      ...p0,
      klant: 'De Boer',
      marge: 10,
      afwerking: { woning: true, ouderDan2: true, locatie: 'binnen' as const, vlakken: afwerkingVan(p0).vlakken },
    }
    const s = afwerkingVan(p)
    expect(s.vlakken.every((v) => vlakBtw(s, v) === 9)).toBe(true)
    const b = berekenAlles(p, voorbeeldPrijsBron, [])
    expect(b.materialen.length).toBeGreaterThan(0)
    const d = maakOfferteData(p, b, standaardBedrijf(), (x) => x)
    expect(d.totaal).toBeGreaterThan(0)
    const spec = offerteBtwSpecificatie(d)
    expect(spec.some((r) => r.tarief === 9 && r.incl > 0)).toBe(true)
    expect(decodeerOfferte(codeerOfferte(d)).totaal).toBe(d.totaal)
  })
  it('Histor staat als waaier in de schilderplattegrond', () => {
    expect(WAAIERS.map((w) => w.id)).toContain('histor')
  })
})
