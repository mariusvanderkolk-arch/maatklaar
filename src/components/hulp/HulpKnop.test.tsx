import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { HulpKnop } from './HulpKnop'

describe('hulpknop op mobiel', () => {
  it('is 48px (tikbaar) en staat rechts met veilige afstand', () => {
    const html = renderToStaticMarkup(<HulpKnop route={{ naam: 'home' }} />)
    expect(html).toContain('h-12 w-12')
    expect(html).toContain('right-3')
    expect(html).toContain('bottom-4')
    expect(html).toContain('aria-label="Hulp en tips"')
  })
  it('staat op projectschermen boven de vaste balk', () => {
    const html = renderToStaticMarkup(<HulpKnop route={{ naam: 'project', id: 'x', stap: 'offerte' }} />)
    expect(html).toContain('bottom-[5.4rem]')
  })
})
