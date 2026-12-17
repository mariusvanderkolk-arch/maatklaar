// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MerkVoet } from './MerkVoet'
import { merkregelAan, standaardBedrijf } from '../lib/bedrijf'
import { leesOfferte } from '../lib/offerte'

let root: Root
let el: HTMLElement

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
})

afterEach(() => {
  act(() => root.unmount())
  el.remove()
})

describe('MerkVoet', () => {
  it('toont huisje, merkregel en merkzin met link naar maatklaar.nl', () => {
    act(() => root.render(<MerkVoet />))
    const voet = el.querySelector('[data-testid="merkvoet"]')
    expect(voet).not.toBeNull()
    expect(voet?.textContent).toContain('Gemaakt met Maatklaar')
    expect(voet?.textContent).toContain('Offerte klaar voor je wegrijdt · maatklaar.nl')
    expect(voet?.querySelector('a')?.getAttribute('href')).toBe('https://maatklaar.nl')
    expect(voet?.querySelector('.duimstok')).not.toBeNull()
  })

  it('heeft nooit een kerstmuts op documenten', () => {
    act(() => root.render(<MerkVoet />))
    expect(el.querySelector('[data-kerstmuts="true"]')).toBeNull()
  })

  it('verdwijnt als de vakman de merkregel uitzet', () => {
    act(() => root.render(<MerkVoet aan={false} />))
    expect(el.querySelector('[data-testid="merkvoet"]')).toBeNull()
    expect(el.textContent).toBe('')
  })
})

describe('merkregelAan', () => {
  it('staat standaard aan, maar is nog niet gevraagd', () => {
    expect(standaardBedrijf().merkregel).toBeUndefined()
    expect(merkregelAan(standaardBedrijf())).toBe(true)
    expect(merkregelAan({})).toBe(true)
    expect(merkregelAan(undefined)).toBe(true)
    expect(merkregelAan(null)).toBe(true)
  })

  it('alleen expliciet uit telt', () => {
    expect(merkregelAan({ merkregel: false })).toBe(false)
    expect(merkregelAan({ merkregel: true })).toBe(true)
  })
})

describe('merkregel in de offerte-link', () => {
  const basis = { v: 1, nr: 'OF-1', totaal: 100, mat: [], bedrijf: { naam: 'Timmer BV' } }

  it('zonder keuze blijft de merkregel aan in de klantweergave', () => {
    const d = leesOfferte(basis)
    expect(d.bedrijf.merkregel).toBeUndefined()
    expect(merkregelAan(d.bedrijf)).toBe(true)
  })

  it('een expliciete "uit" van de vakman reist mee', () => {
    const d = leesOfferte({ ...basis, bedrijf: { naam: 'Timmer BV', merkregel: false } })
    expect(d.bedrijf.merkregel).toBe(false)
    expect(merkregelAan(d.bedrijf)).toBe(false)
  })
})
