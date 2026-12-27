import { describe, expect, it } from 'vitest'
import { PLAN_MARGE, planMarge } from './OntwerpPlan'
import { WAND_DIKTE } from '../../lib/ontwerp/model'

/** Linkerrand van het verticale maatlabel in canvas-cm, bij schaal s (cm per schermpixel). */
const labelLinks = (s: number) => -WAND_DIKTE - 22 * s - (12.5 * s * 1.56) / 2

describe('planMarge: maatlabels nooit afgesneden', () => {
  it('houdt de basismarge aan voor een gewone badkamer op mobiel', () => {
    expect(planMarge(240, 358)).toBe(PLAN_MARGE)
  })
  it('groeit mee bij grote ruimtes zodat het label binnen het canvas blijft', () => {
    for (const lengte of [240, 400, 600, 800, 1200]) {
      const m = planMarge(lengte, 358)
      const s = (lengte + 2 * m) / 358
      expect(-m).toBeLessThanOrEqual(labelLinks(s))
    }
  })
})
