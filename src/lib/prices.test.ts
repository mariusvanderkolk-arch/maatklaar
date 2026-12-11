import { describe, expect, it } from 'vitest'
import { prijsEenheid } from './prices'

describe('prijsEenheid', () => {
  it('toont stortkosten per m³ alleen waar de catalogus dat ook zegt', () => {
    expect(prijsEenheid('stort-puin')).toBe('m³')
    expect(prijsEenheid('stort-hout')).toBe('m³')
    expect(prijsEenheid('stort-grond')).toBe('m³')
    expect(prijsEenheid('afvalverwerking')).toBe('m³')
  })

  it('maakt van asbestinventarisatie en klein chemisch afval geen m³-prijs', () => {
    expect(prijsEenheid('stort-asbest')).toBe('st.')
    expect(prijsEenheid('stort-kca')).toBe('keer')
  })
})
