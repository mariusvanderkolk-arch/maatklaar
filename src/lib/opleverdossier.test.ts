import { describe, expect, it } from 'vitest'
import { dossierTitel, maakDossier } from './opleverdossier'
import { nieuwProject } from './defaults'
import type { Factuur } from './factuur'
import type { Oplevering } from './oplevering'

const handt = { naam: 'X', handtekening: 'data:image/png;base64,AAA', op: '2026-12-01T10:00:00.000Z' }
const oplevering = (o: Partial<Oplevering> = {}): Oplevering => ({ datum: '2026-12-01', punten: [{ id: '1', onderdeel: 'Wandtegels', status: 'goed' }, { id: '2', onderdeel: 'Kitwerk', status: 'restpunt', notitie: 'Naad', fotoId: 'f2' }], ...o })
const factuur = (o: Partial<Factuur> = {}): Factuur => ({
  id: 'f1', nummer: 'F-1', projectId: 'p', offerteNummer: 'OF-1', datum: '2026-11-10', vervaldatum: '2026-11-24', status: 'betaald', bedrijf: {}, klant: 'J', adres: '', project: 'B',
  regels: [{ id: 'r', soort: 'materiaal', omschrijving: 'w', detail: '', excl: 1000, btw: 21 }], notitie: '', aangemaakt: 0, ...o,
})
const basis = () => ({ ...nieuwProject({ naam: 'Badkamer Jansen', klant: 'Fam. Jansen' }), id: 'p' })

describe('maakDossier', () => {
  it('meldt wat er nog ontbreekt', () => {
    expect(maakDossier(basis(), [], '2026-12-08').hiaten).toEqual(['Er is nog geen opleverrapport gemaakt.', 'Er is geen akkoord op de offerte vastgelegd.'])
    const half = maakDossier({ ...basis(), oplevering: oplevering() }, [], '2026-12-08')
    expect(half.hiaten[0]).toMatch(/niet door beide partijen getekend/)
    expect(half.opgeleverd).toBe(false)
  })
  it('compleet dossier: akkoord, handtekeningen en geen hiaten', () => {
    const p = { ...basis(), offerte: { teken: { token: 't', hash: 'h', nr: '1', code: 'c', gedeeldOp: 0, getekend: { naam: 'Jansen', op: '2026-11-01T09:00:00Z', handtekening: 'data:image/png;base64,B' } } }, oplevering: oplevering({ aannemer: handt, klant: handt }) }
    const d = maakDossier(p, [], '2026-12-08')
    expect(d.hiaten).toEqual([])
    expect(d.akkoord).toMatchObject({ naam: 'Jansen', soort: 'digitaal' })
    expect(d.opgeleverd).toBe(true)
  })
  it('handmatig akkoord telt ook', () => {
    const d = maakDossier({ ...basis(), offerte: { akkoord: { naam: 'Jansen', datum: '2026-11-01' } } }, [], '2026-12-08')
    expect(d.akkoord).toEqual({ naam: 'Jansen', datum: '2026-11-01', soort: 'handmatig' })
  })
  it('restpunten en de fotogalerij: foto’s van restpunten staan niet dubbel', () => {
    const p = { ...basis(), fotos: [{ id: 'f1', naam: 'Voor', createdAt: 1 }, { id: 'f2', naam: 'Kit', createdAt: 2 }], oplevering: oplevering({ punten: [{ id: '2', onderdeel: 'Kitwerk', status: 'restpunt', fotoId: 'f2' }, { id: '3', onderdeel: 'Voeg', status: 'restpunt', afgerondOp: '2026-12-03' }] }) }
    const d = maakDossier(p, [], '2026-12-08')
    expect(d.galerij.map((x) => x.id)).toEqual(['f1'])
    expect(d.restpunten).toHaveLength(2)
    expect(d.openRestpunten).toBe(1)
  })
  it('meerwerk met teken en totaal', () => {
    const mw = (nr: number, soort: 'meer' | 'minder', bedrag: number, getekend = true) => ({ id: `m${nr}`, nr, datum: '2026-11-15', soort, omschrijving: `Werk ${nr}`, reden: '', modus: 'bedrag' as const, bedrag, materiaal: 0, uren: 0, ...(getekend ? { teken: { token: 't', hash: 'h', nr: '1', code: 'c', gedeeldOp: 0, getekend: { naam: 'J', op: 'x', handtekening: 'y' } } } : {}) })
    const d = maakDossier({ ...basis(), offerte: { nummer: 'OF-7' }, meerwerk: [mw(1, 'meer', 250), mw(2, 'minder', 100, false), { ...mw(3, 'meer', 10), omschrijving: '  ' }] }, [], '2026-12-08')
    expect(d.meerwerk.map((m) => [m.bon, m.bedrag, m.getekend])).toEqual([['OF-7-MW1', 250, true], ['OF-7-MW2', -100, false]])
    expect(d.meerwerkTotaal).toBe(150)
  })
  it('facturen van dit project, zonder concepten en op volgorde, met totaal incl. btw', () => {
    const d = maakDossier(basis(), [factuur({ id: 'b', nummer: 'F-2', datum: '2026-12-01', status: 'verzonden', vervaldatum: '2026-12-05' }), factuur(), factuur({ id: 'c', status: 'concept' }), factuur({ id: 'd', projectId: 'ander' })], '2026-12-08')
    expect(d.facturen.map((x) => [x.nummer, x.status, x.bedrag])).toEqual([['F-1', 'Betaald', 1210], ['F-2', 'Te laat', 1210]])
    expect(d.gefactureerd).toBe(2420)
  })
})

describe('dossierTitel', () => {
  it('geeft een veilige bestandsnaam voor de PDF', () => {
    expect(dossierTitel({ naam: 'Badkamer: Jansen/Zuid', klant: 'Fam. "J"' })).toBe('Opleverdossier Badkamer Jansen Zuid - Fam. J')
    expect(dossierTitel({ naam: '', klant: '' })).toBe('Opleverdossier')
  })
})
