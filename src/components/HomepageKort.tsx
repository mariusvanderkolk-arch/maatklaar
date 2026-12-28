import { PlayCircle } from 'lucide-react'
import { Button, Eyebrow } from './ui'
import { ProefKnop } from './ProefKnop'
import { LANDING_FAQ, GRATIS_UITLEG } from './LandingVertrouwen'
import { ga } from '../lib/router'

/**
 * Concept (nog niet live): korte homepage.
 * Alleen hero (ongewijzigd) → ketenstrip → bewijsblok → korte FAQ → eindknop.
 * Dubbele blokken (losse voorbeeld-offerte, maker/belknop, tekenen-uitleg,
 * vergelijking, vragenlijst) zitten al in ketenstrip/bewijsblok of op /over.
 */

// Vijf vragen die de grootste drempels wegnemen: kosten, moeite, eigen prijzen,
// gewoonte (Excel) en gegevens. Teksten komen uit de bestaande FAQ.
const KORTE_FAQ_VRAGEN = [
  'Is Maatklaar echt gratis?',
  'Moet ik iets installeren of een account maken?',
  'Kan ik mijn eigen prijzen gebruiken?',
  'Ik doe het al jaren in Excel. Waarom overstappen?',
  'Waar staan mijn gegevens?',
]

export function KorteFaq() {
  const items = KORTE_FAQ_VRAGEN.map((v) => LANDING_FAQ.find((i) => i.vraag === v)).filter(
    (i): i is (typeof LANDING_FAQ)[number] => Boolean(i),
  )
  return (
    <section className="mt-8" aria-labelledby="faq-titel" data-testid="korte-faq">
      <div className="card p-5 sm:p-8">
        <Eyebrow>Veelgestelde vragen</Eyebrow>
        <h2 id="faq-titel" className="mt-2 text-[1.5rem] leading-tight font-extrabold text-balance text-ink sm:text-[1.8rem]">
          Eerst even dit, dan pas beginnen
        </h2>
        <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-ink-soft">
          De vijf vragen die vakmensen het vaakst stellen voordat ze beginnen.
        </p>
        <div className="mt-5 divide-y divide-sand-200">
          {items.map((item) => (
            <details key={item.vraag} className="group py-1">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-2 font-semibold text-ink marker:hidden">
                {item.vraag}
                <span aria-hidden="true" className="text-xl leading-none text-gold-700 transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-3xl pb-4 text-[0.94rem] leading-relaxed text-ink-soft">{item.antwoord}</p>
            </details>
          ))}
        </div>
        <a
          href="#/over"
          className="mt-4 inline-block text-sm font-semibold text-ink underline decoration-gold-400 decoration-[3px] underline-offset-4 hover:decoration-gold-500"
        >
          Meer uitleg over Maatklaar bekijken
        </a>
      </div>
    </section>
  )
}

export function EindCta() {
  return (
    <section className="mt-8" aria-labelledby="eind-titel" data-testid="eind-cta">
      <div className="card overflow-hidden bg-ink text-sand-50">
        <div className="duimstok" aria-hidden="true" />
        <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-gold-300 uppercase">Klaar voor je wegrijdt</p>
            <h2 id="eind-titel" className="mt-2 text-[1.5rem] leading-tight font-extrabold text-balance sm:text-[1.8rem]">
              Je werk is strak. Dan hoort je offerte dat ook te zijn.
            </h2>
            <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-sand-100/85">
              Start gratis, zonder account en zonder betaalgegevens. Eén echte klus erin en je ziet zelf of het werkt.
              Dag 1 zet je je eigen prijzen erin, daarna rekent elke offerte met jouw tarieven.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            <ProefKnop className="w-full" />
            <Button variant="secondary" icon={<PlayCircle className="h-4.5 w-4.5" />} onClick={() => ga('/demo')}>
              Bekijk eerst de demo
            </Button>
            <p className="max-w-xs text-center text-xs leading-relaxed text-sand-100/75">{GRATIS_UITLEG}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
