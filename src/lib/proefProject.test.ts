import { describe, expect, it } from 'vitest'
import { proefProject } from './proefProject'
import { zijnVoorbeeldMaten } from './voorbeeldMaten'

describe('proefProject (hoofdknop op de homepage)', () => {
  it('maakt een badkamer met de voorbeeldmaten, zodat de bezoeker niets hoeft te typen', () => {
    const p = proefProject(1_700_000_000_000)
    expect(p.type).toBe('badkamer')
    expect(zijnVoorbeeldMaten(p)).toBe(true)
    expect(p.afmetingen.lengte).toBeGreaterThan(0)
    expect(p.naam).toMatch(/^Badkamer 2,4×1,8 m$/)
    expect(p.createdAt).toBe(1_700_000_000_000)
    expect(p.klant).toBe('')
  })
  it('geeft elke keer een eigen id', () => {
    expect(proefProject().id).not.toBe(proefProject().id)
  })
})
