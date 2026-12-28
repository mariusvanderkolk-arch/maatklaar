// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../lib/router', () => ({ ga: vi.fn() }))

import { BewijsBlok, Ketenstrip } from './KetenBewijs'
import { ga } from '../lib/router'

let root: Root
let el: HTMLElement
beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
  vi.mocked(ga).mockClear()
})
afterEach(() => {
  act(() => root.unmount())
  el.remove()
})

function klik(knop: Element) {
  act(() => {
    knop.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
}

describe('concept: ketenstrip onder de hero', () => {
  it('toont alle zes stappen en wisselt het uitlegpaneel bij tikken', () => {
    act(() => root.render(<Ketenstrip />))
    const tekst = () => el.textContent ?? ''
    expect(tekst()).toContain('Eén keten, niks overtypen')
    for (const label of ['Inmeten', 'Plattegrond', '3D', 'Eigen prijzen', 'WhatsApp-akkoord', 'Meerwerk + factuur']) {
      expect(tekst()).toContain(label)
    }
    // Start op stap 1 met meetcontroles.
    expect(tekst()).toContain('1. Inmeten met meetcontroles')

    const knoppen = el.querySelectorAll('[data-testid="ketenstrip"] button')
    expect(knoppen.length).toBe(6)
    klik(knoppen[4])
    expect(tekst()).toContain('5. Klant tekent via WhatsApp')
    expect(tekst()).toContain('wanneer het hem uitkomt')
    expect(knoppen[4].getAttribute('aria-pressed')).toBe('true')

    klik(knoppen[5])
    expect(tekst()).toContain('6. Meerwerk en factuur')
    expect(tekst()).not.toContain('tekent meteen')
    expect(tekst()).not.toContain('Slimmer Wonen')
  })
})

describe('concept: bewijsblok onder de hero', () => {
  it('voorbeeld-offerte klapt open met fictieve prijzen, eerlijk gelabeld', () => {
    act(() => root.render(<BewijsBlok />))
    expect(el.querySelector('[data-testid="bewijs-offerte-regels"]')).toBeNull()
    klik(el.querySelector('[data-testid="bewijs-offerte-knop"]')!)
    const tekst = el.textContent ?? ''
    expect(el.querySelector('[data-testid="bewijs-offerte-regels"]')).not.toBeNull()
    expect(tekst).toContain('€ 6.940,00')
    expect(tekst).toContain('Voorbeeld met fictieve prijzen')
    expect(tekst).toContain('geen verzonnen reviews')
  })

  it('demo-knop, belknop met tijden en eerlijke regels staan erin', () => {
    act(() => root.render(<BewijsBlok />))
    const tekst = el.textContent ?? ''
    klik(el.querySelector('[data-testid="bewijs-demo-knop"]')!)
    expect(ga).toHaveBeenCalledWith('/demo')

    const bel = el.querySelector('[data-testid="bewijs-belknop"]') as HTMLAnchorElement
    expect(bel.getAttribute('href')).toBe('tel:+31640210974')
    expect(tekst).toContain('06 40210974')
    expect(tekst).toContain('17.00–20.00')
    expect(tekst).toContain('teruggebeld')
    expect(tekst).toContain('Eerlijke regels')
    // Niks verzonnen of verboden publiceren.
    expect(tekst).not.toContain('KvK')
    expect(tekst).not.toContain('tekent meteen')
    expect(tekst).not.toContain('Slimmer Wonen')
  })
})
