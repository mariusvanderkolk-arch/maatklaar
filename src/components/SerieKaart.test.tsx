// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { nieuwProject } from '../lib/defaults'
import { SerieKaart } from './SerieKaart'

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

describe('SerieKaart', () => {
  it('biedt serie starten aan met uitleg over het sjabloon', () => {
    const p = nieuwProject({ naam: 'Badkamer complex' })
    act(() => root.render(<SerieKaart p={p} />))
    expect(el.textContent).toContain('Nog meer dezelfde badkamers?')
    expect(el.textContent).toContain('Serie starten')
    const knop = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Serie starten'))
    act(() => knop?.dispatchEvent(new MouseEvent('click', { bubbles: true })))
    expect(el.textContent).toContain('Aantal woningen (totaal)')
    expect(el.textContent).toContain('Maak 20 woningen')
  })

  it('linkt naar het serie-overzicht als het project al in een serie zit', () => {
    const p = nieuwProject({ naam: 'Badkamer complex', serie: { id: 's1', naam: 'Badkamer complex', woning: 'Woning 12' } })
    act(() => root.render(<SerieKaart p={p} />))
    expect(el.textContent).toContain('Serie: Badkamer complex')
    expect(el.textContent).toContain('Dit is Woning 12')
    expect(el.textContent).toContain('Serie-overzicht')
  })
})
