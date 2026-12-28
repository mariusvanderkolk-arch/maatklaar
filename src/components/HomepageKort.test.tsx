// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../lib/router', () => ({ ga: vi.fn() }))

import { EindCta, KorteFaq } from './HomepageKort'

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

describe('concept: korte homepage', () => {
  it('korte FAQ toont precies vijf vragen, waaronder gratis en Excel', () => {
    act(() => root.render(<KorteFaq />))
    const tekst = el.textContent ?? ''
    expect(el.querySelectorAll('details')).toHaveLength(5)
    expect(tekst).toContain('Is Maatklaar echt gratis?')
    expect(tekst).toContain('Ik doe het al jaren in Excel. Waarom overstappen?')
    expect(tekst).toContain('Kan ik mijn eigen prijzen gebruiken?')
  })

  it('eindknop raakt identiteit en frictie, zonder verboden beloftes', () => {
    act(() => root.render(<EindCta />))
    const tekst = el.textContent ?? ''
    expect(tekst).toContain('Je werk is strak. Dan hoort je offerte dat ook te zijn.')
    expect(tekst).toContain('zonder account en zonder betaalgegevens')
    expect(tekst).not.toContain('tekent meteen')
  })
})
