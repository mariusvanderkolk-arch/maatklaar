import { describe, expect, it } from 'vitest'
import {
  btwOverzicht, factuurBtw, factuurControle, facturenCsv, kwartaalOverzicht, kwartaalVan, leverdatumVan, maakCreditfactuur, normaliseerFactuur, uitreikDeadline,
  type Factuur, type FactuurRegel,
} from './factuur'
import { codeerFactuur, decodeerFactuur, factuurWhatsappTekst } from './factuurDelen'
import { leesOfferte, codeerOfferte, offerteGegevensControle, type OfferteData } from './offerte'

const regel = (excl: number, btw: 21 | 9 = 21, soort: 'materiaal' | 'arbeid' = 'materiaal'): FactuurRegel => ({ id: `r${excl}${btw}`, soort, omschrijving: 'Werk', detail: '', excl, btw })
const goedBedrijf = { naam: 'Van Dijk Bouw', adres: 'Dorpsstraat 1, 3295 AB \'s-Gravendeel', btw: 'NL123456789B01', kvk: '12345678', iban: 'NL91ABNA0417164300' }
const factuur = (o: Partial<Factuur> = {}): Factuur => ({
  id: 'f1', nummer: 'F-2026-001', projectId: 'p', offerteNummer: 'OF-1', datum: '2026-11-10', vervaldatum: '2026-11-24', status: 'verzonden',
  bedrijf: goedBedrijf, klant: 'Fam. Jansen', adres: 'Laan 2, Dordrecht', project: 'Badkamer', regels: [regel(1000), regel(500, 9, 'arbeid')], notitie: '', aangemaakt: 0, ...o,
})

describe('btw verlegd', () => {
  it('rekent geen btw, maar toont de grondslag per tarief', () => {
    const o = btwOverzicht([regel(1000), regel(500, 9, 'arbeid')], true)
    expect(o.perTarief).toEqual([{ tarief: 21, grondslag: 1000, btw: 0 }, { tarief: 9, grondslag: 500, btw: 0 }])
    expect(o.totaalBtw).toBe(0)
    expect(o.totaalIncl).toBe(1500)
  })
  it('normale factuur blijft hetzelfde', () => {
    expect(factuurBtw(factuur()).totaalBtw).toBe(255)
    expect(factuurBtw(factuur({ btwVerlegd: true })).totaalIncl).toBe(1500)
  })
})

describe('factuurControle (factuureisen Belastingdienst)', () => {
  it('complete factuur: geen punten', () => {
    expect(factuurControle(factuur({ status: 'concept' }), '2026-11-12')).toEqual([])
  })
  it('meldt ontbrekende bedrijfs- en klantgegevens', () => {
    const ids = factuurControle(factuur({ bedrijf: { naam: 'X' }, klant: '', adres: '' }), '2026-11-12').map((p) => p.id)
    expect(ids).toEqual(expect.arrayContaining(['adres', 'btw', 'kvk', 'iban', 'klant', 'klant-adres']))
  })
  it('controleert formaten van btw-id, KvK en IBAN', () => {
    const ids = factuurControle(factuur({ bedrijf: { ...goedBedrijf, btw: '123', kvk: '12', iban: 'NL00' } }), '2026-11-12').map((p) => p.id)
    expect(ids).toEqual(expect.arrayContaining(['btw-fmt', 'kvk-fmt', 'iban-fmt']))
  })
  it('btw verlegd vereist het btw-id van de opdrachtgever', () => {
    expect(factuurControle(factuur({ btwVerlegd: true }), '2026-11-12').map((p) => p.id)).toContain('klant-btw')
    expect(factuurControle(factuur({ btwVerlegd: true, klantBtw: 'NL987654321B01' }), '2026-11-12')).toEqual([])
    expect(factuurControle(factuur({ btwVerlegd: true, klantBtw: 'NL12' }), '2026-11-12').map((p) => p.id)).toContain('klant-btw-fmt')
  })
  it('waarschuwt als de uitreikdatum (15e van de maand na levering) voorbij is', () => {
    const f = factuur({ status: 'concept', leverdatum: '2026-09-20' })
    expect(factuurControle(f, '2026-10-16').map((p) => p.id)).toContain('uitreik')
    expect(factuurControle(f, '2026-10-15').map((p) => p.id)).not.toContain('uitreik')
  })
  it('uitreikDeadline gaat goed over de jaargrens', () => {
    expect(uitreikDeadline('2026-12-20')).toBe('2027-01-15')
    expect(uitreikDeadline('2026-03-01')).toBe('2026-04-15')
  })
  it('leverdatum valt terug op factuurdatum', () => {
    expect(leverdatumVan(factuur())).toBe('2026-11-10')
    expect(leverdatumVan(factuur({ leverdatum: '2026-11-02' }))).toBe('2026-11-02')
  })
})

describe('creditfactuur', () => {
  it('draait bedragen om, houdt btw-tarieven en verwijst naar het origineel', () => {
    let n = 0
    const c = maakCreditfactuur(factuur({ status: 'betaald', betaaldOp: '2026-11-20' }), { id: 'c1', nummer: 'F-2026-002', datum: '2026-12-01', uid: () => `u${++n}`, nu: 5 })
    expect(c.creditVan).toBe('F-2026-001')
    expect(c.status).toBe('concept')
    expect(c.betaaldOp).toBeUndefined()
    expect(c.regels.map((r) => [r.excl, r.btw])).toEqual([[-1000, 21], [-500, 9]])
    expect(factuurBtw(c).totaalIncl).toBe(-1755)
    expect(c.leverdatum).toBe('2026-11-10')
    expect(c.notitie).toContain('F-2026-001')
  })
  it('overleeft normaliseren en delen via link', () => {
    const c = maakCreditfactuur(factuur({ btwVerlegd: true, klantBtw: 'NL987654321B01' }), { id: 'c1', nummer: 'F-2026-002', datum: '2026-12-01', uid: () => 'u', nu: 5 })
    const terug = decodeerFactuur(codeerFactuur(c))
    expect(terug.creditVan).toBe('F-2026-001')
    expect(terug.btwVerlegd).toBe(true)
    expect(terug.klantBtw).toBe('NL987654321B01')
    expect(factuurWhatsappTekst(terug, 'https://x')).toContain('creditfactuur F-2026-002 bij factuur F-2026-001')
  })
  it('normaliseert onbekende of ongeldige extra velden weg', () => {
    const f = normaliseerFactuur({ ...factuur(), leverdatum: 'morgen', btwVerlegd: 'ja', creditVan: 5 })!
    expect(f.leverdatum).toBeUndefined()
    expect(f.btwVerlegd).toBeUndefined()
    expect(f.creditVan).toBeUndefined()
  })
})

describe('kwartaaloverzicht en CSV', () => {
  const lijst = [
    factuur({ id: 'a', nummer: 'F-2026-001', datum: '2026-10-05' }),
    factuur({ id: 'b', nummer: 'F-2026-002', datum: '2026-12-01', regels: [regel(200)] }),
    factuur({ id: 'c', nummer: 'F-2026-003', datum: '2026-12-02', btwVerlegd: true, klantBtw: 'NL987654321B01', regels: [regel(300), regel(100, 9, 'arbeid')] }),
    factuur({ id: 'd', nummer: 'F-2026-004', datum: '2026-12-03', status: 'concept' }),
    factuur({ id: 'e', nummer: 'F-2026-005', datum: '2026-12-04', creditVan: 'F-2026-002', regels: [regel(-200)] }),
    factuur({ id: 'f', nummer: 'F-2026-006', datum: '2026-07-04', regels: [regel(100)] }),
  ]
  it('kwartaal van een datum', () => {
    expect(kwartaalVan('2026-10-05')).toEqual({ jaar: 2026, kwartaal: 4 })
    expect(kwartaalVan('2026-03-31')).toEqual({ jaar: 2026, kwartaal: 1 })
  })
  it('telt per kwartaal, zonder concepten, met verlegd apart en credit negatief', () => {
    const k = kwartaalOverzicht(lijst)
    expect(k.map((x) => x.sleutel)).toEqual(['2026-K4', '2026-K3'])
    const k4 = k[0]
    expect(k4.aantal).toBe(4)
    expect(k4.omzet21).toBe(1000 + 200 - 200)
    expect(k4.btw21).toBe(210)
    expect(k4.omzet9).toBe(500)
    expect(k4.btw9).toBe(45)
    expect(k4.omzetVerlegd).toBe(400)
    expect(k4.btwTotaal).toBe(255)
  })
  it('CSV: ; als scheiding, decimale komma, BOM, geen concepten, verlegd zonder btw', () => {
    const csv = facturenCsv(lijst)
    const regels = csv.replace(/^\uFEFF/, '').trim().split('\r\n')
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(regels[0].split(';')[0]).toBe('Factuurnummer')
    expect(regels).toHaveLength(1 + 5)
    expect(csv).not.toContain('F-2026-004')
    const verlegd = regels.find((r) => r.startsWith('F-2026-003'))!.split(';')
    expect(verlegd[12]).toBe('ja')
    expect(verlegd[9]).toBe('0,00')
    expect(verlegd[14]).toBe('400,00')
    expect(regels.find((r) => r.startsWith('F-2026-005'))).toContain('-200,00')
  })
  it('zet cellen met ; of aanhalingstekens tussen aanhalingstekens', () => {
    const csv = facturenCsv([factuur({ klant: 'Jansen; "de Bouwer"' })])
    expect(csv).toContain('"Jansen; ""de Bouwer"""')
  })
})

describe('offerte: prijsafspraak, voorwaarden, gegevenscheck', () => {
  const basis: OfferteData = {
    v: 1, nr: 'OF-1', datum: '2026-12-01', geldigTot: '2026-12-31', bedrijf: { naam: 'X' }, klant: 'K', adres: 'A', project: 'P', ruimte: 'Badkamer', maten: '2×2 m',
    werk: [], opp: [], mat: [['Tegel', '1 × doos', 10, 0]], matTotaal: 10, arb: [], tarief: 50, arbTotaal: 0, totaal: 10, notities: '', betaaltermijn: '', prijsTekst: '',
  }
  it('neemt prijsSoort, uitvoering en voorwaarden mee via de link en negeert onzin', () => {
    const d = leesOfferte(JSON.parse(JSON.stringify({ ...basis, prijsSoort: 'vast', uitvoering: 'Start week 12', voorwaarden: 'AVA 2013 is van toepassing.' })))
    expect(d.prijsSoort).toBe('vast')
    expect(d.uitvoering).toBe('Start week 12')
    expect(d.voorwaarden).toBe('AVA 2013 is van toepassing.')
    const slecht = leesOfferte({ ...basis, prijsSoort: 'gratis', uitvoering: '   ', voorwaarden: '' })
    expect(slecht.prijsSoort).toBeUndefined()
    expect(slecht.uitvoering).toBeUndefined()
    expect(slecht.voorwaarden).toBeUndefined()
    expect(leesOfferte(JSON.parse(JSON.stringify(basis))).prijsSoort).toBeUndefined()
  })
  it('kapt voorwaarden af op 600 tekens', () => {
    expect(leesOfferte({ ...basis, voorwaarden: 'x'.repeat(900) }).voorwaarden).toHaveLength(600)
    expect(codeerOfferte(basis).length).toBeGreaterThan(10)
  })
  it('gegevenscheck: wat ontbreekt er', () => {
    const ids = offerteGegevensControle(basis).map((p) => p.id)
    expect(ids).toEqual(expect.arrayContaining(['adres', 'kvk', 'btw', 'contact']))
    expect(offerteGegevensControle({ ...basis, bedrijf: { naam: 'X', adres: 'a', kvk: '12345678', btw: 'NL123456789B01', email: 'a@b.nl' } })).toEqual([])
    expect(offerteGegevensControle({ ...basis, klant: '', bedrijf: { naam: 'X', adres: 'a', kvk: '1', btw: 'b', email: 'a@b.nl' } }).map((p) => p.id)).toEqual(['klant'])
  })
})
