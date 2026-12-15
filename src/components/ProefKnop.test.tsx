// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const box = vi.hoisted(() => ({ track: vi.fn(), ga: vi.fn(), voegToe: vi.fn(), mag: true }))
vi.mock('../lib/analytics', () => ({ track: (...a: unknown[]) => box.track(...a) }))
vi.mock('../lib/router', () => ({ ga: (...a: unknown[]) => box.ga(...a) }))
vi.mock('../lib/store', () => ({ projectStore: { voegToe: (...a: unknown[]) => box.voegToe(...a), alle: () => [] } }))
vi.mock('../lib/billing/store', () => ({ useProjectToegang: () => ({ mag: box.mag }) }))

import { ProefKnop } from './ProefKnop'

let root: Root
let el: HTMLElement
beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  box.track.mockClear(); box.ga.mockClear(); box.voegToe.mockClear(); box.mag = true
  el = document.createElement('div')
  document.body.appendChild(el)
  root = createRoot(el)
})
afterEach(() => { act(() => root.unmount()); el.remove() })

describe('hoofdknop "Probeer gratis zonder account"', () => {
  it('heeft het label dat de drempel wegneemt', () => {
    act(() => root.render(<ProefKnop />))
    expect(el.querySelector('[data-testid="proef-knop"]')?.textContent).toBe('Probeer gratis zonder account')
  })
  it('maakt direct een voorbeeldproject en opent de offerte, zonder dialoog of typen', () => {
    act(() => root.render(<ProefKnop />))
    act(() => el.querySelector<HTMLButtonElement>('[data-testid="proef-knop"]')!.click())
    expect(box.voegToe).toHaveBeenCalledTimes(1)
    expect(box.voegToe.mock.calls[0][0]).toMatchObject({ type: 'badkamer' })
    expect(box.track).toHaveBeenCalledWith('snelstart_gestart')
    expect(box.track).toHaveBeenCalledWith('project_created')
    expect(box.ga).toHaveBeenCalledWith(expect.stringMatching(/^\/project\/.+\/offerte$/))
  })
  it('stuurt naar de bestaande poort (/nieuw) als er geen project bij mag, zonder project te maken', () => {
    box.mag = false
    act(() => root.render(<ProefKnop />))
    act(() => el.querySelector<HTMLButtonElement>('[data-testid="proef-knop"]')!.click())
    expect(box.voegToe).not.toHaveBeenCalled()
    expect(box.ga).toHaveBeenCalledWith('/nieuw')
  })
})
