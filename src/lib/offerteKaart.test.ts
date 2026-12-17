import { describe, expect, it } from 'vitest'
import { isGetekend, kaartBestandsnaam, kaartDeelTekst, maakKaartGegevens, STANDAARD_KAART_OPTIES, tekenDatumTekst } from './offerteKaart'
import type { Project } from './types'

const basis = {
  type: 'badkamer',
  klant: 'Fam. De Boer',
  adres: 'Dorpsstraat 1, Voorbeeldorp',
  offerte: { teken: { token: 't', hash: 'h', nr: 'OF-1', code: 'c', gedeeldOp: 0, getekend: { naam: 'P. de Boer', op: '2026-12-17T10:00:00.000Z', handtekening: 'data:image/png;base64,x' } } },
} as unknown as Project

describe('offertekaart privacy-standaard', () => {
  it('standaard geen bedrag en nooit klantnaam of adres', () => {
    const g = maakKaartGegevens(basis, 'Voorbeeld Bouw & Renovatie', 13257.99)
    expect(STANDAARD_KAART_OPTIES.bedrag).toBe(false)
    expect(g.bedragTekst).toBeNull()
    const alles = JSON.stringify(g) + kaartDeelTekst(g) + kaartBestandsnaam(basis)
    expect(alles).not.toContain('De Boer')
    expect(alles).not.toContain('Dorpsstraat')
    expect(alles).not.toContain('13.257')
  })

  it('bedrag alleen als de vakman het expliciet aanzet', () => {
    const g = maakKaartGegevens(basis, 'Voorbeeld Bouw', 13257.99, { bedrijf: true, bedrag: true })
    expect(g.bedragTekst).toContain('13.257,99')
  })

  it('bedrijfsnaam uit te zetten, lege naam blijft weg', () => {
    expect(maakKaartGegevens(basis, 'Voorbeeld Bouw', 100, { bedrijf: false, bedrag: false }).bedrijfNaam).toBeNull()
    expect(maakKaartGegevens(basis, '  ', 100).bedrijfNaam).toBeNull()
  })
})

describe('offertekaart teksten', () => {
  it('titel, klustype, datum en merkvoet', () => {
    const g = maakKaartGegevens(basis, 'Voorbeeld Bouw & Renovatie', 100)
    expect(g.titel).toBe('Offerte getekend met Maatklaar')
    expect(g.klus).toBe('Badkamer')
    expect(g.datumTekst).toContain('17 december 2026')
    expect(g.merkregel).toBe('Gemaakt met Maatklaar')
    expect(g.merkzin).toBe('Offerte klaar voor je wegrijdt · maatklaar.nl')
    expect(kaartDeelTekst(g)).toContain('Gemaakt met Maatklaar — offerte klaar voor je wegrijdt · maatklaar.nl')
    expect(kaartDeelTekst(g)).not.toContain('tekent meteen')
  })

  it('handmatig akkoord telt ook als getekend, met datum', () => {
    const p = { type: 'keuken', offerte: { akkoord: { naam: 'Klant', datum: '2026-12-10' } } } as unknown as Project
    expect(isGetekend(p)).toBe(true)
    expect(tekenDatumTekst(p)).toContain('10 december 2026')
    expect(maakKaartGegevens(p, '', 100).klus).toBe('Keuken')
  })

  it('niet getekend is geen kaart', () => {
    expect(isGetekend({ offerte: {} })).toBe(false)
    expect(isGetekend({})).toBe(false)
    expect(tekenDatumTekst({ offerte: {} })).toBe('')
  })
})
