import { describe, expect, it } from 'vitest'
import { contactKlikScript } from './contactklik.mjs'
import { vakpaginaBadkamer } from './vakpagina-badkamer.mjs'
import { inmeetsoftwarePagina } from './inmeetsoftware.mjs'

describe('contactklik-meting op statische SEO-pagina’s', () => {
  it('meet whatsapp_klik en bel_klik met alleen de vaste plek als detail', () => {
    const s = contactKlikScript('vakpagina')
    expect(s).toContain("meet('whatsapp_klik')")
    expect(s).toContain("meet('bel_klik')")
    expect(s).toContain("detail:'vakpagina'")
    expect(s).toContain('/rest/v1/events')
    expect(s).toContain('keepalive:true')
  })

  it('respecteert Do Not Track, Global Privacy Control en bots, en bevat geen telefoonnummer', () => {
    const s = contactKlikScript('inmeetsoftware')
    expect(s).toContain('doNotTrack')
    expect(s).toContain('globalPrivacyControl')
    expect(s).toContain('webdriver')
    expect(s).not.toContain('0640210974')
    expect(s).not.toContain('31640210974')
    expect(s).not.toContain('06 40210974')
  })

  it('staat op de vakpagina en de inmeetsoftware-pagina met de juiste plek', () => {
    expect(vakpaginaBadkamer().inhoud).toContain("detail:'vakpagina'")
    expect(inmeetsoftwarePagina().inhoud).toContain("detail:'inmeetsoftware'")
  })
})
