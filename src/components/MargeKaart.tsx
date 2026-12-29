import { EyeOff, PiggyBank } from 'lucide-react'
import { Button, Card, CardHeader, NumberField } from './ui'
import { euro } from '../lib/format'
import { margeOverzicht, margeRegels, projectMarge, begrens } from '../lib/marge'
import { bedrijfStore, standaardMarge } from '../lib/bedrijf'
import { projectStore } from '../lib/store'
import type { berekenAlles } from '../lib/useCalc'
import type { Project } from '../lib/types'

/** Intern overzicht voor de aannemer: één margepercentage op al het materiaal. De klant ziet dit nooit. */
export function MargeKaart({ p, b }: { p: Project; b: Pick<ReturnType<typeof berekenAlles>, 'inkoop' | 'arbeidKosten'> }) {
  const regels = margeRegels(p, b.inkoop.regels)
  const arbeid = (p.offerte?.metArbeid ?? true) ? b.arbeidKosten : 0
  const o = margeOverzicht(regels, arbeid)
  const afwijkend = Object.keys(p.margeRegels ?? {}).length
  // Eén percentage voor al het materiaal; oude marges per regel vervallen zodra je het percentage zet.
  // Marge-geheugen: de laatst gebruikte marge wordt de standaard voor nieuwe projecten (aanpasbaar in Instellingen).
  const zetProject = (v: number) => {
    const m = begrens(v)
    projectStore.werkBij(p.id, (x) => ({ ...x, marge: m, margeRegels: undefined }))
    if (standaardMarge() !== m) bedrijfStore.set({ ...bedrijfStore.get(), margeMateriaal: m })
  }
  const rij = (label: string, waarde: number, nadruk = false, sub?: string) => (
    <div className={`flex items-baseline justify-between gap-4 border-b border-sand-200 py-2.5 last:border-0 ${nadruk ? 'font-semibold text-ink' : 'text-ink-soft'}`}>
      <dt className="text-[0.88rem]">
        {label}
        {sub && <span className="block text-[0.74rem] font-normal text-ink-muted">{sub}</span>}
      </dt>
      <dd className="tabnum text-[0.95rem] whitespace-nowrap">{euro(waarde)}</dd>
    </div>
  )
  return (
    <div data-testid="marge-kaart">
    <Card>
      <CardHeader icon={<PiggyBank className="h-5 w-5" />} title="Marge op materiaal" sub="Alleen voor jou, niet zichtbaar voor de klant" />
      <div className="space-y-4 px-5 pt-1 pb-5 sm:px-6">
        <NumberField label="Marge op al het materiaal" unit="%" decimals={1} min={0} value={projectMarge(p)} onChange={zetProject} hint="Eén percentage voor al het materiaal, bijv. 10 of 15%. Wordt verwerkt in de materiaalprijzen op de offerte. 0 = uit. Maatklaar onthoudt je laatste marge als standaard voor nieuwe projecten." />
        {afwijkend > 0 && (
          <div className="rounded-xl bg-sand-50 px-3.5 py-3 text-[0.82rem] leading-snug text-ink-soft ring-1 ring-sand-200">
            <p>Dit project heeft nog oude, afwijkende marges per materiaalregel ({afwijkend}×). Die blijven werken tot je hierboven één percentage zet.</p>
            <Button size="sm" variant="secondary" className="mt-2" onClick={() => zetProject(projectMarge(p))}>Alles op {projectMarge(p)}% zetten</Button>
          </div>
        )}
        <dl>
          {rij('Inkoop materiaal', o.inkoop)}
          {rij('Marge materiaal', o.marge)}
          {rij('Verkoop materiaal (op offerte)', o.verkoop, true)}
          {rij('Arbeid', o.arbeid)}
          {rij('Jouw verdiensten', o.verdiensten, true, `marge + arbeid · ${euro(o.exBtw.verdiensten)} excl. btw`)}
        </dl>
        <p className="flex items-start gap-2 rounded-xl bg-sand-50 px-3 py-2.5 text-[0.76rem] leading-relaxed text-ink-muted ring-1 ring-sand-200">
          <EyeOff className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Bedragen inclusief btw (het gekozen tarief op de offerte).
        </p>
      </div>
    </Card>
    </div>
  )
}
