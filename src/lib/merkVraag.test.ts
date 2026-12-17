// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { bedrijfStore, standaardBedrijf } from './bedrijf'
import { beantwoordMerkVraag, merkPoort, merkVraagOpen, metMerkKeuze } from './merkVraag'
import type { OfferteData } from './offerte'

beforeEach(() => {
  localStorage.clear()
  bedrijfStore.set(standaardBedrijf())
  beantwoordMerkVraag(null)
})

describe('merkPoort', () => {
  it('vraagt eerst als er nog geen voorkeur is, en verstuurt pas na ja', () => {
    const actie = vi.fn()
    merkPoort(actie)
    expect(merkVraagOpen()).toBe(true)
    expect(actie).not.toHaveBeenCalled()
    beantwoordMerkVraag(true)
    expect(merkVraagOpen()).toBe(false)
    expect(actie).toHaveBeenCalledWith(true, true)
    expect(bedrijfStore.get().merkregel).toBe(true)
  })

  it('bij nee gaat het document er zonder merkvoet uit en wordt de keuze onthouden', () => {
    const actie = vi.fn()
    merkPoort(actie)
    beantwoordMerkVraag(false)
    expect(actie).toHaveBeenCalledWith(false, true)
    expect(bedrijfStore.get().merkregel).toBe(false)
  })

  it('onthouden voorkeur: daarna nooit meer vragen', () => {
    merkPoort(() => {})
    beantwoordMerkVraag(false)
    const actie = vi.fn()
    merkPoort(actie)
    expect(merkVraagOpen()).toBe(false)
    expect(actie).toHaveBeenCalledWith(false, false)
  })

  it('annuleren verstuurt niets en bewaart geen voorkeur', () => {
    const actie = vi.fn()
    merkPoort(actie)
    beantwoordMerkVraag(null)
    expect(actie).not.toHaveBeenCalled()
    expect(bedrijfStore.get().merkregel).toBeUndefined()
    // volgende keer wordt het gewoon opnieuw gevraagd
    merkPoort(actie)
    expect(merkVraagOpen()).toBe(true)
    beantwoordMerkVraag(true)
    expect(actie).toHaveBeenCalledWith(true, true)
  })

  it('voorkeur uit Instellingen wordt gerespecteerd zonder vraag', () => {
    bedrijfStore.set({ ...standaardBedrijf(), merkregel: false })
    const actie = vi.fn()
    merkPoort(actie)
    expect(merkVraagOpen()).toBe(false)
    expect(actie).toHaveBeenCalledWith(false, false)
  })
})

describe('metMerkKeuze', () => {
  const d = { bedrijf: { naam: 'Timmer BV' } } as unknown as OfferteData

  it('nee zet merkregel false in de documentgegevens', () => {
    expect(metMerkKeuze(d, false).bedrijf.merkregel).toBe(false)
  })

  it('ja haalt een oude "uit" weg', () => {
    const uit = { bedrijf: { naam: 'Timmer BV', merkregel: false } } as unknown as OfferteData
    expect(metMerkKeuze(uit, true).bedrijf.merkregel).toBeUndefined()
    expect(metMerkKeuze(d, true)).toBe(d)
  })
})
