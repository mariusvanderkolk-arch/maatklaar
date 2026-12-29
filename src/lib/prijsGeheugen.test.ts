import { describe, expect, it } from 'vitest'
import { gebruikAantal, leegGeheugen, neemVorigeOver, normaliseerGeheugen, oudePrijsTekst, prijsIsOud, telGebruik, vaakGebruiktIds, vorigeProject, zaaiUitProjecten } from './prijsGeheugen'
import { nieuwProject } from './defaults'

describe('prijsgeheugen', () => {
  it('telt gebruik per artikel en onthoudt het laatste moment', () => {
    let g = leegGeheugen()
    g = telGebruik(g, 'tegellijm', new Date('2026-12-01T10:00:00Z'))
    g = telGebruik(g, 'tegellijm', new Date('2026-12-20T10:00:00Z'))
    g = telGebruik(g, 'kit', new Date('2026-12-21T10:00:00Z'))
    expect(gebruikAantal(g, 'tegellijm')).toBe(2)
    expect(gebruikAantal(g, 'kit')).toBe(1)
    expect(gebruikAantal(g, 'primer')).toBe(0)
    expect(g.gebruik.tegellijm.laatst).toBe('2026-12-20T10:00:00.000Z')
  })

  it('vaak gebruikt: alleen vanaf 2 keer, meest gebruikt eerst, met maximum', () => {
    let g = leegGeheugen()
    const tel = (id: string, n: number, dag: number) => {
      for (let i = 0; i < n; i++) g = telGebruik(g, id, new Date(2026, 11, dag))
    }
    tel('a', 14, 1)
    tel('b', 12, 2)
    tel('c', 1, 3)
    tel('d', 12, 4)
    expect(vaakGebruiktIds(g)).toEqual(['a', 'd', 'b'])
    expect(vaakGebruiktIds(g, 2)).toEqual(['a', 'd'])
  })

  it('normaliseert rommelige opslag zonder te crashen', () => {
    expect(normaliseerGeheugen(null)).toEqual({ gebruik: {} })
    expect(normaliseerGeheugen('x')).toEqual({ gebruik: {} })
    const g = normaliseerGeheugen({ gebruik: { a: { aantal: 3.7, laatst: '2026-01-01' }, b: { aantal: 0 }, c: 'nee', d: { aantal: 2, laatst: 'geen datum' } } })
    expect(g.gebruik.a.aantal).toBe(3)
    expect(g.gebruik.b).toBeUndefined()
    expect(g.gebruik.c).toBeUndefined()
    expect(g.gebruik.d.aantal).toBe(2)
  })

  it('zaait uit bestaande projecten, voorbeelden tellen niet mee', () => {
    const g = zaaiUitProjecten([
      { extraArtikelen: [{ id: 'kit' }, { id: 'kit' }, { id: 'eigen-x' }], updatedAt: 1000 },
      { voorbeeld: true, extraArtikelen: [{ id: 'kit' }] },
      { extraArtikelen: 'nee' },
      null,
    ])
    expect(gebruikAantal(g, 'kit')).toBe(2)
    expect(gebruikAantal(g, 'eigen-x')).toBe(1)
    expect(zaaiUitProjecten('nee')).toEqual({ gebruik: {} })
  })
})

describe('prijsversheid', () => {
  const nu = new Date('2026-12-29T12:00:00')
  it('ouder dan 6 maanden is oud, jonger niet', () => {
    expect(prijsIsOud('2026-06-15T12:00:00', nu)).toBe(true)
    expect(prijsIsOud('2026-07-15T12:00:00', nu)).toBe(false)
    expect(prijsIsOud(undefined, nu)).toBe(false)
    expect(prijsIsOud('geen datum', nu)).toBe(false)
  })
  it('hinttekst noemt maand en jaar', () => {
    expect(oudePrijsTekst('2026-06-15T12:00:00')).toBe('Prijs van juni 2026, nog actueel?')
    expect(oudePrijsTekst('2025-01-02T12:00:00')).toBe('Prijs van januari 2025, nog actueel?')
  })
})

describe('zelfde als vorige', () => {
  it('kiest het meest recente project van hetzelfde type, geen voorbeeld', () => {
    const oud = nieuwProject({ type: 'badkamer', naam: 'Oud', updatedAt: 100 })
    const nieuw = nieuwProject({ type: 'badkamer', naam: 'Nieuw', updatedAt: 200 })
    const keuken = nieuwProject({ type: 'keuken', naam: 'Keuken', updatedAt: 300 })
    const voorbeeld = nieuwProject({ type: 'badkamer', naam: 'Voorbeeld', updatedAt: 400, voorbeeld: true })
    expect(vorigeProject([oud, nieuw, keuken, voorbeeld], 'badkamer')?.naam).toBe('Nieuw')
    expect(vorigeProject([oud, nieuw], 'badkamer', nieuw.id)?.naam).toBe('Oud')
    expect(vorigeProject([keuken], 'badkamer')).toBeUndefined()
  })

  it('neemt werkzaamheden, artikelen en marge over, met nieuwe sleutels', () => {
    const vorige = nieuwProject({
      type: 'badkamer',
      marge: 25,
      sanitairDoorKlant: true,
      extraArtikelen: [{ sleutel: 'oud1', id: 'kit', aantal: 3 }],
    })
    vorige.scope = { ...vorige.scope, wandtegels: true }
    let n = 0
    const o = neemVorigeOver(vorige, () => `nieuw${++n}`)
    expect(o.scope.wandtegels).toBe(true)
    expect(o.marge).toBe(25)
    expect(o.sanitairDoorKlant).toBe(true)
    expect(o.extraArtikelen).toEqual([{ sleutel: 'nieuw1', id: 'kit', aantal: 3 }])
    // origineel onaangeroerd
    expect(vorige.extraArtikelen?.[0].sleutel).toBe('oud1')
  })

  it('zonder marge of artikelen blijft de overname leeg daarop', () => {
    const vorige = nieuwProject({ type: 'badkamer' })
    const o = neemVorigeOver(vorige, () => 'x')
    expect(o.marge).toBeUndefined()
    expect(o.extraArtikelen).toEqual([])
  })
})
