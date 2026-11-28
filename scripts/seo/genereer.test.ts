import { describe, expect, it } from 'vitest'
import { seoPaginas } from './genereer.mjs'

type SeoPagina = {
  pad: string
  titel: string
  meta: string
  h1: string
  inhoud: string
  faq: [string, string][]
  links: [string, [string, string][]][]
}

describe('seo-pagina offerte-badkamer-app', () => {
  const paginas = seoPaginas() as SeoPagina[]
  const paden = paginas.map((p) => p.pad)
  const landing = paginas.find((p) => p.pad === 'offerte-badkamer-app/')

  it('heeft unieke paden', () => {
    expect(paden).toEqual([...new Set(paden)])
  })

  it('is een korte landingspagina met demo- en startknop', () => {
    expect(landing).toBeTruthy()
    expect(landing!.h1).toBe('Badkamer offerte maken in een paar minuten')
    expect(landing!.titel).toBe('Badkamer offerte maken in een paar minuten | Maatklaar')
    expect(landing!.meta.toLowerCase()).toContain('opmeten en offerte in één app')
    expect(landing!.inhoud).toContain('Bekijk de demo')
    expect(landing!.inhoud).toContain('Start je eerste project – gratis')
    expect(landing!.inhoud).toContain('@/#/demo')
    expect(landing!.inhoud).toContain('badkamer-offerte-maken/')
    expect(landing!.inhoud).toContain('gratis-offerte-app-badkamerrenovatie/')
    expect(landing!.faq.length).toBeGreaterThanOrEqual(3)
  })

  it('wordt vanuit bestaande badkamerpagina’s terugverwezen', () => {
    const gids = paginas.find((p) => p.pad === 'badkamer-offerte-maken/')
    const app = paginas.find((p) => p.pad === 'gratis-offerte-app-badkamerrenovatie/')
    expect(gids!.inhoud).toContain('offerte-badkamer-app/')
    expect(app!.inhoud).toContain('offerte-badkamer-app/')
  })
})
