// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { Logo, LogoMark } from './Logo'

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

describe('logo met kerstmuts (kerstperiode 2026)', () => {
  it('toont het mutsje in de header (Logo), ook compact', () => {
    act(() => root.render(<Logo />))
    expect(el.querySelector('[data-kerstmuts="true"]')).not.toBeNull()
    act(() => root.render(<Logo compact />))
    expect(el.querySelector('[data-kerstmuts="true"]')).not.toBeNull()
  })

  it('laat het mutsje weg in LogoMark zonder prop (offerte/factuur-documenten)', () => {
    act(() => root.render(<LogoMark />))
    expect(el.querySelector('[data-kerstmuts="true"]')).toBeNull()
  })
})
