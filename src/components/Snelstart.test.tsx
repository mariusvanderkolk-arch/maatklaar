// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const box = vi.hoisted(() => ({ track: vi.fn() }))
vi.mock('../lib/analytics', () => ({ track: (...a: unknown[]) => box.track(...a) }))
vi.mock('../lib/router', () => ({ ga: vi.fn() }))
vi.mock('../lib/billing/store', () => ({ useProjectToegang: () => ({ mag: true }) }))

import { SnelstartKnop } from './Snelstart'
import { VOORBEELD_ZIN } from './Inspreken'

let root: Root
let el: HTMLElement
beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  box.track.mockClear()
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
})
afterEach(() => { act(() => root.unmount()); el.remove(); document.body.innerHTML = '' })

describe('Snelstart als tweede keuze', () => {
  it('soort "eigen" toont één rustige knop, geen tweede grote CTA', () => {
    act(() => root.render(<SnelstartKnop soort="eigen" />))
    expect(el.querySelector('[data-testid="eigen-klus-knop"]')?.textContent).toBe('Of beschrijf je eigen klus')
    expect(el.querySelector('[data-testid="snelstart-knop"]')).toBeNull()
    expect(el.querySelector('[data-testid="vertel-de-klus"]')).toBeNull()
  })
  it('de dialoog biedt een voorbeeldzin, zodat niemand met een lege tekstvak hoeft te beginnen', () => {
    act(() => root.render(<SnelstartKnop soort="eigen" />))
    act(() => el.querySelector<HTMLButtonElement>('[data-testid="eigen-klus-knop"]')!.click())
    const maak = document.querySelector<HTMLButtonElement>('[data-testid="snelstart-maak"]')!
    expect(maak.disabled).toBe(true)
    act(() => document.querySelector<HTMLButtonElement>('[data-testid="snelstart-voorbeeld"]')!.click())
    expect(document.querySelector<HTMLTextAreaElement>('[data-testid="snelstart-tekst"]')!.value).toBe(VOORBEELD_ZIN)
    expect(document.querySelector<HTMLButtonElement>('[data-testid="snelstart-maak"]')!.disabled).toBe(false)
  })
})
