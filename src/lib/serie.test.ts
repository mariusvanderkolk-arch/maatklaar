import { describe, expect, it } from 'vitest'
import { leesSerie, nieuwProject } from './defaults'
import {
  afwijkingBedrag,
  matenLijkenOpElkaar,
  metAfwijking,
  neemSjabloonOver,
  prijsVerschil,
  serieStatusVan,
  serieTotalen,
  serieWoningen,
  startSerie,
  vindMaatMatch,
  woningTotaal,
} from './serie'
import type { Project } from './types'

const badkamer = (naam: string, lengte: number, breedte: number, hoogte = 2.6, extra: Partial<Project> = {}): Project => {
  const p = nieuwProject({ naam, ...extra })
  p.afmetingen = { ...p.afmetingen, lengte, breedte, hoogte, tegelhoogte: hoogte, douche: { breedte: 0.9, diepte: 1.2 } }
  return p
}

describe('maatherkenning', () => {
  it('herkent dezelfde maten binnen de tolerantie', () => {
    const eerder = badkamer('Woning 12', 2.4, 1.8)
    const nu = badkamer('Woning 13', 2.41, 1.79, 2.58)
    expect(matenLijkenOpElkaar(nu.afmetingen, eerder.afmetingen, 'badkamer')).toBe(true)
  })

  it('geeft geen match bij een duidelijk andere badkamer', () => {
    const eerder = badkamer('Woning 12', 2.4, 1.8)
    const nu = badkamer('Andere klant', 3.1, 2.2)
    expect(matenLijkenOpElkaar(nu.afmetingen, eerder.afmetingen, 'badkamer')).toBe(false)
    expect(vindMaatMatch(nu, [eerder, nu])).toBeUndefined()
  })

  it('vindt het beste eerdere project en toont gelijke en afwijkende maten', () => {
    const eerder = badkamer('Woning 12', 2.4, 1.8)
    eerder.afmetingen.douche = { breedte: 0.9, diepte: 1.2 }
    const nu = badkamer('Woning 13', 2.4, 1.8)
    nu.afmetingen.douche = { breedte: 1.0, diepte: 1.2 }
    const match = vindMaatMatch(nu, [eerder, nu])
    expect(match?.project.id).toBe(eerder.id)
    expect(match?.regels.find((r) => r.label === 'Lengte')?.gelijk).toBe(true)
    expect(match?.regels.find((r) => r.label === 'Douchebreedte')?.gelijk).toBe(false)
  })

  it('zwijgt bij beginmaten, voorbeelden, ander type en afgewezen projecten', () => {
    const eerder = badkamer('Woning 12', 2.5, 2.0)
    const vers = nieuwProject({ naam: 'Vers' }) // beginmaten 2,5 × 2,0
    expect(vindMaatMatch(vers, [eerder, vers])).toBeUndefined()

    const nu = badkamer('Woning 13', 2.4, 1.8)
    const voorbeeld = badkamer('Voorbeeld', 2.4, 1.8, 2.6, { voorbeeld: true })
    const toilet = badkamer('Toilet', 2.4, 1.8)
    toilet.type = 'toilet'
    expect(vindMaatMatch(nu, [voorbeeld, toilet, nu])).toBeUndefined()
    expect(vindMaatMatch(nu, [badkamer('Woning 12', 2.4, 1.8), nu], new Set([badkamer('x', 2.4, 1.8).id]))).toBeDefined()
    const bron = badkamer('Woning 12', 2.4, 1.8)
    expect(vindMaatMatch(nu, [bron, nu], new Set([bron.id]))).toBeUndefined()
  })

  it('neemt het sjabloon over en houdt eigen naam en klant', () => {
    const bron = badkamer('Woning 12', 2.4, 1.8, 2.6, { klant: 'Woningcorporatie', marge: 12, extraArtikelen: [{ sleutel: 's1', id: 'kit-sanitair', aantal: 2 }] })
    bron.scope.inloopdouche = true
    const nu = badkamer('Woning 13', 2.41, 1.8, 2.6, { klant: 'Woningcorporatie' })
    const over = neemSjabloonOver(nu, bron)
    expect(over.id).toBe(nu.id)
    expect(over.naam).toBe('Woning 13')
    expect(over.afmetingen.lengte).toBe(2.4)
    expect(over.scope.inloopdouche).toBe(true)
    expect(over.marge).toBe(12)
    expect(over.extraArtikelen).toHaveLength(1)
    expect(over.extraArtikelen?.[0].sleutel).not.toBe('s1')
    expect(over.offerte).toBeUndefined()
  })
})

describe('serie starten', () => {
  it('maakt 20 woningen vanaf woning 12, bron telt mee', () => {
    const bron = badkamer('Badkamer complex', 2.4, 1.8, 2.6, { klant: 'Woningcorporatie', adres: 'Complexlaan 1', marge: 10 })
    bron.scope.wandtegels = true
    let n = 0
    const { serieId, bron: bronMetSerie, woningen } = startSerie(bron, {
      aantal: 20,
      startNummer: 12,
      basisTotaal: 8450,
      serieId: 'serie-1',
      nu: 1_700_000_000_000,
      maakId: () => `woning-${++n}`,
    })
    expect(serieId).toBe('serie-1')
    expect(bronMetSerie.serie?.woning).toBe('Woning 12')
    expect(bronMetSerie.serie?.basisTotaal).toBe(8450)
    expect(woningen).toHaveLength(19)
    expect(woningen[0].serie?.woning).toBe('Woning 13')
    expect(woningen[18].serie?.woning).toBe('Woning 31')
    expect(woningen[0].serie?.status).toBe('te-meten')
    expect(woningen[0].serie?.bronId).toBe(bron.id)
    expect(woningen[0].afmetingen.lengte).toBe(2.4)
    expect(woningen[0].scope.wandtegels).toBe(true)
    expect(woningen[0].marge).toBe(10)
    expect(woningen[0].klant).toBe('Woningcorporatie')
    expect(woningen[0].offerte).toBeUndefined()
    expect(woningen[0].fotos).toEqual([])
    const alle = serieWoningen([woningen[5], bronMetSerie, woningen[0]], 'serie-1')
    expect(alle.map((p) => p.serie?.woning)).toEqual(['Woning 12', 'Woning 13', 'Woning 18'])
  })

  it('begrenst het aantal woningen', () => {
    const bron = badkamer('Complex', 2.4, 1.8)
    expect(startSerie(bron, { aantal: 1 }).woningen).toHaveLength(1)
    expect(startSerie(bron, { aantal: 500 }).woningen).toHaveLength(99)
  })
})

describe('status, afwijking en totalen', () => {
  it('leidt status af uit de offerte en respecteert handmatige status', () => {
    const bron = badkamer('Complex', 2.4, 1.8)
    const { bron: b, woningen } = startSerie(bron, { aantal: 3, basisTotaal: 8000 })
    expect(serieStatusVan(woningen[0])).toBe('te-meten')
    expect(serieStatusVan(b)).toBe('offerte-klaar')
    const gedeeld = { ...b, offerte: { gedeeldOp: 1 } }
    expect(serieStatusVan(gedeeld)).toBe('offerte-klaar')
    const getekend = { ...b, offerte: { akkoord: { naam: 'Klant', datum: '2026-12-30' } } }
    expect(serieStatusVan(getekend)).toBe('getekend')
    const bezig = { ...getekend, serie: { ...b.serie!, status: 'in-uitvoering' as const } }
    expect(serieStatusVan(bezig)).toBe('in-uitvoering')
  })

  it('legt een afwijking als meerwerkbon vast en telt het prijsverschil', () => {
    const bron = badkamer('Complex', 2.4, 1.8)
    const { woningen } = startSerie(bron, { aantal: 3, basisTotaal: 8000 })
    const met = metAfwijking(woningen[0], 'Andere kraan', 375, { id: 'mw-1', datum: '2026-12-30' })
    expect(met.meerwerk).toHaveLength(1)
    expect(met.meerwerk?.[0].soort).toBe('meer')
    expect(met.serie?.afwijking).toBe('Andere kraan')
    expect(afwijkingBedrag(met)).toBe(375)
    expect(woningTotaal(8000, met)).toBe(8375)
    expect(prijsVerschil(met, 8375)).toBe(375)
    const minder = metAfwijking(met, 'Geen nis', -200, { id: 'mw-2', datum: '2026-12-30' })
    expect(minder.meerwerk?.[1].soort).toBe('minder')
    expect(afwijkingBedrag(minder)).toBe(175)
    expect(metAfwijking(met, '', 100)).toBe(met)
    expect(metAfwijking(met, 'Niks', 0)).toBe(met)
  })

  it('telt serietotalen en gemiddelde', () => {
    expect(serieTotalen([8000, 8375, 8000])).toEqual({ aantal: 3, totaal: 24375, gemiddeld: 8125 })
    expect(serieTotalen([])).toEqual({ aantal: 0, totaal: 0, gemiddeld: 0 })
  })

  it('leest serie-info veilig in en weigert rommel', () => {
    expect(leesSerie({ id: 's1', naam: 'Complex', woning: 'Woning 12', status: 'klaar', basisTotaal: 8000 })?.status).toBe('klaar')
    expect(leesSerie({ id: 's1', woning: 'Woning 12', status: 'onbekend' })?.status).toBeUndefined()
    expect(leesSerie({ woning: 'Woning 12' })).toBeUndefined()
    expect(leesSerie('rommel')).toBeUndefined()
    expect(leesSerie(undefined)).toBeUndefined()
  })
})
