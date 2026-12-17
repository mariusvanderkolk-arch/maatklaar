// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MerkVraag } from './MerkVraag'
import { bedrijfStore, standaardBedrijf } from '../lib/bedrijf'
import { beantwoordMerkVraag, merkPoort, MERK_VRAAG } from '../lib/merkVraag'

let root: Root
let el: HTMLElement

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  bedrijfStore.set(standaardBedrijf())
  beantwoordMerkVraag(null)
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  act(() => root.render(<MerkVraag />))
})

afterEach(() => {
  act(() => root.unmount())
  el.remove()
  document.body.style.overflow = ''
})

describe('MerkVraag-dialoog', () => {
  it('toont de vraag met ja/nee en de merkvoet als voorbeeld', () => {
    const actie = vi.fn()
    act(() => merkPoort(actie))
    expect(document.body.textContent).toContain(MERK_VRAAG)
    expect(document.querySelector('[data-testid="merk-vraag"]')).not.toBeNull()
    expect(document.querySelector('[data-testid="merkvoet"]')).not.toBeNull()
    const ja = document.querySelector<HTMLButtonElement>('[data-testid="merk-vraag-ja"]')
    const nee = document.querySelector<HTMLButtonElement>('[data-testid="merk-vraag-nee"]')
    expect(ja?.textContent).toBe('Ja')
    expect(nee?.textContent).toBe('Nee')
    act(() => nee?.click())
    expect(actie).toHaveBeenCalledWith(false, true)
    expect(bedrijfStore.get().merkregel).toBe(false)
  })
})
