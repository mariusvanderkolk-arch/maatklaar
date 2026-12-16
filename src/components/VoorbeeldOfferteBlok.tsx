import { useMemo } from 'react'
import { FileText, PenLine, PlayCircle, ReceiptText, Ruler } from 'lucide-react'
import { Button, Eyebrow } from './ui'
import { OfferteDocument } from './OfferteDocument'
import { ProefKnop } from './ProefKnop'
import { demoOfferte } from '../lib/demo'
import { euro } from '../lib/format'
import { ga } from '../lib/router'

const PUNTEN = [
  {
    icon: Ruler,
    titel: 'Plattegrond als bijlage',
    tekst: 'De opgemeten ruimte staat getekend in de offerte, zodat je klant precies ziet wat er gebeurt.',
  },
  {
    icon: FileText,
    titel: 'Materialen en arbeid per regel',
    tekst: 'Elke regel met aantal en bedrag, doorgerekend met jouw eigen prijzen en uurtarief.',
  },
  {
    icon: ReceiptText,
    titel: 'Totaal inclusief btw',
    tekst: 'Onder het totaal staat de btw-specificatie: grondslag, btw-bedrag en totaal inclusief btw.',
  },
  {
    icon: PenLine,
    titel: 'Tekenen via WhatsApp',
    tekst: 'Je klant opent de offerte op zijn telefoon en tekent wanneer het hem uitkomt. Jij ziet het akkoord terug in de app.',
  },
]

/**
 * Voorbeeld-offerte op de landing: het echte offertedocument, doorgerekend met
 * het fictieve demo-project en voorbeeldprijzen. Zo zien bezoekers precies wat
 * de klant ontvangt, zonder dat er echte bedrijfs- of klantgegevens in staan.
 */
export function VoorbeeldOfferteBlok() {
  const d = useMemo(() => demoOfferte(), [])
  return (
    <section className="mt-8" aria-labelledby="voorbeeld-offerte-titel" data-testid="landing-voorbeeld-offerte">
      <div className="card overflow-hidden">
        <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          <div>
            <Eyebrow>Voorbeeld-offerte</Eyebrow>
            <h2 id="voorbeeld-offerte-titel" className="mt-2 text-[1.5rem] leading-tight font-extrabold text-balance text-ink sm:text-[1.8rem]">
              Dit is wat je klant ontvangt
            </h2>
            <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-ink-soft">
              Een fictief voorbeeld: badkamerrenovatie van 2,4 × 1,8 meter, doorgerekend met voorbeeldprijzen. Totaal {euro(d.totaal)} inclusief btw. Bij
              jouw offerte staan je eigen logo, bedrijfsnaam en prijzen erop.
            </p>
            <ul className="mt-5 grid gap-4">
              {PUNTEN.map((p) => (
                <li key={p.titel} className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold-100 ring-1 ring-gold-300">
                    <p.icon className="h-4.5 w-4.5 text-gold-700" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-semibold text-ink">{p.titel}</span>
                    <span className="mt-0.5 block text-[0.9rem] leading-snug text-ink-soft">{p.tekst}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <Button variant="secondary" icon={<PlayCircle className="h-4.5 w-4.5" />} onClick={() => ga('/demo/klant')}>
                Bekijk hem volledig in de demo
              </Button>
              <ProefKnop />
            </div>
          </div>

          <div className="relative min-w-0">
            <span className="absolute top-3 left-3 z-10 rounded-full bg-ink px-2.5 py-0.5 text-[0.7rem] font-bold tracking-[0.14em] text-paper uppercase">
              Fictief voorbeeld
            </span>
            <p className="sr-only">
              Voorbeeld van een offerte voor een badkamerrenovatie met plattegrond, materialen en arbeid per regel en een totaal van {euro(d.totaal)}{' '}
              inclusief btw. De volledige offerte is te bekijken in de demo.
            </p>
            <div aria-hidden="true" className="max-h-[560px] overflow-hidden rounded-2xl ring-1 ring-sand-300 sm:max-h-[680px]">
              <OfferteDocument d={d} className="shadow-none ring-0" />
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 rounded-b-2xl bg-gradient-to-t from-paper via-paper/85 to-transparent" />
          </div>
        </div>
      </div>
    </section>
  )
}
