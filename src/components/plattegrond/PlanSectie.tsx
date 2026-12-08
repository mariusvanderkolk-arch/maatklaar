/** Bijlage op de offerte (afdruk, PDF én klantlink): opmeten-plattegrond op schaal met titelblok en wandaanzichten. */
import { useMemo } from 'react'
import { Plattegrond } from '../Plattegrond'
import { WandAanzichten } from './WandAanzichten'
import { getal } from '../../lib/format'
import { datumNl, type OfferteData } from '../../lib/offerte'
import { planUitCompact, type CompactPlan } from '../../lib/planOfferte'
import { kiesSchaal, maakIndeling, planGeometrie } from '../../lib/plattegrondIndeling'
import { heeftAanzichten } from '../../lib/wandAanzicht'

const TYPE_NAAM: Record<string, string> = { badkamer: 'Badkamer', toilet: 'Toilet', keuken: 'Keuken', vloer: 'Vloer', aanbouw: 'Aanbouw' }

export function PlanSectie({ pl, d }: { pl: CompactPlan; d: OfferteData }) {
  const plan = useMemo(() => planUitCompact(pl), [pl])
  const ind = useMemo(() => maakIndeling({ afmetingen: plan.afmetingen, scope: plan.scope, type: plan.type, posities: plan.posities }), [plan])
  const schaal = kiesSchaal(planGeometrie(ind))
  const eigen = Object.keys(plan.posities).length > 0
  const props = {
    type: plan.type, afmetingen: plan.afmetingen, scope: plan.scope, posities: plan.posities,
    vloertegel: plan.scope.vloertegels ? plan.vloertegel : undefined,
  }
  const rijen: [string, string][] = [
    ['Project', d.project || TYPE_NAAM[plan.type] || 'Plattegrond'],
    ...(d.klant ? [['Opdrachtgever', d.klant] as [string, string]] : []),
    ...(d.adres ? [['Adres', d.adres] as [string, string]] : []),
    ['Datum', datumNl(d.datum)],
    ['Offerte', d.nr],
    ['Schaal', `1:${schaal} (A4, afdrukken op 100%)`],
    ['Ruimte', `${TYPE_NAAM[plan.type] ?? ''} · ${getal(ind.oppervlak)} m² vloer · hoogte ${getal(plan.afmetingen.hoogte)} m`],
    ...(d.bedrijf.naam ? [['Getekend door', d.bedrijf.naam] as [string, string]] : []),
  ]
  return (
    <section className="mt-10 border-t border-sand-300 pt-8 print:mt-0 print:break-before-page print:border-0 print:pt-0" data-testid="plan-bijlage">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-700">Bijlage</p>
          <h2 className="font-display text-[1.35rem] font-semibold">Plattegrond{heeftAanzichten(plan.type) ? ' en wandaanzichten' : ''}</h2>
        </div>
        <p className="text-[0.78rem] text-ink-muted">{eigen ? 'Indeling zoals ingetekend' : 'Indeling indicatief'} · maten in meters</p>
      </div>
      <div className="avoid-break mt-3 overflow-hidden rounded-xl bg-white ring-1 ring-sand-200 print:rounded-none">
        <div className="px-3 py-4 print:hidden">
          <Plattegrond {...props} className="mx-auto block h-auto w-full max-w-[520px]" />
        </div>
        <div className="hidden justify-center py-3 print:flex">
          <Plattegrond {...props} afdrukSchaal={schaal} />
        </div>
        <dl className="grid border-t-2 border-ink text-[0.74rem] sm:grid-cols-2 print:grid-cols-2" data-testid="titelblok">
          {rijen.map(([k, v]) => (
            <div key={k} className="flex gap-2 border-b border-sand-200 px-3 py-1.5 sm:odd:border-r print:odd:border-r">
              <dt className="w-24 shrink-0 font-semibold uppercase tracking-wider text-[0.62rem] leading-[1.2rem] text-ink-muted">{k}</dt>
              <dd className="min-w-0 font-medium break-words text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      {heeftAanzichten(plan.type) && (
        <div className="avoid-break mt-5">
          <h3 className="text-[0.95rem] font-semibold">Wandaanzichten</h3>
          <p className="text-[0.74rem] text-ink-muted">Gezien vanuit de ruimte, onderling op dezelfde schaal. Wand A is de bovenste wand op de plattegrond, daarna met de klok mee.</p>
          <WandAanzichten {...props} wandtegel={plan.wandtegel} className="mt-3 print:grid-cols-2" />
        </div>
      )}
      <p className="mt-3 text-[0.7rem] text-ink-muted">Schematische tekening op basis van de opgemeten maten. Controleer maten ter plaatse voor bestellen of zagen.</p>
    </section>
  )
}
