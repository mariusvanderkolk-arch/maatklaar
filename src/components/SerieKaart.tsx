/**
 * Serie starten vanaf de offerte: "Nog meer dezelfde badkamers?"
 * Het huidige project wordt het sjabloon; de andere woningen komen er als kopieën bij,
 * elk met een eigen offerte. Staat dit project al in een serie, dan linkt de kaart
 * naar het serie-overzicht.
 */
import { useState } from 'react'
import { ArrowRight, Building2 } from 'lucide-react'
import { euro, getal } from '../lib/format'
import { bewaarProjectKopie } from '../lib/projectKopie'
import { ga } from '../lib/router'
import { MAX_SERIE_WONINGEN, startSerie } from '../lib/serie'
import { projectStore } from '../lib/store'
import type { Project } from '../lib/types'
import { indicatieTotaal } from '../lib/voorbeeldMaten'
import { useBerekening } from '../lib/useCalc'
import { Button, Card, NumberField } from './ui'
import { toast } from './Toast'

export function SerieKaart({ p }: { p: Project }) {
  const berekening = useBerekening(p)
  const [open, setOpen] = useState(false)
  const [aantal, setAantal] = useState(20)
  const [startNummer, setStartNummer] = useState(1)

  if (p.serie) {
    return (
      <Card className="no-print p-5" data-testid="serie-kaart">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[0.98rem] font-semibold text-ink">
              <Building2 className="h-4.5 w-4.5 text-gold-700" /> Serie: {p.serie.naam}
            </p>
            <p className="mt-0.5 text-[0.85rem] text-ink-muted">
              Dit is {p.serie.woning}. Bekijk alle woningen, statussen en het serietotaal in het overzicht.
            </p>
          </div>
          <Button variant="secondary" onClick={() => ga(`/serie/${p.serie!.id}`)}>
            Serie-overzicht <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    )
  }

  const totaal = indicatieTotaal(p, berekening)
  const start = () => {
    const { serieId, bron, woningen } = startSerie(p, { aantal, startNummer, basisTotaal: totaal })
    projectStore.werkBij(p.id, () => bron)
    for (const woning of woningen) bewaarProjectKopie(p, woning)
    toast(`Serie gestart: ${woningen.length + 1} woningen met hetzelfde sjabloon`)
    ga(`/serie/${serieId}`)
  }

  return (
    <Card className="no-print p-5" data-testid="serie-kaart">
      <p className="flex items-center gap-2 text-[0.98rem] font-semibold text-ink">
        <Building2 className="h-4.5 w-4.5 text-gold-700" /> Nog meer dezelfde {p.type === 'badkamer' ? 'badkamers' : 'ruimtes'}?
      </p>
      <p className="mt-1 text-[0.85rem] leading-snug text-ink-muted">
        Bijvoorbeeld 20 woningen in een appartementencomplex met dezelfde maten. Dit project wordt het sjabloon:
        maten, werkzaamheden, artikelen en marge gaan mee naar elke woning. Elke woning krijgt een eigen offerte.
      </p>
      {!open ? (
        <Button className="mt-3.5" variant="secondary" onClick={() => setOpen(true)}>
          Serie starten
        </Button>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Aantal woningen (totaal)" value={aantal} decimals={0} step={1} min={2} onChange={(v) => setAantal(Math.max(2, Math.min(MAX_SERIE_WONINGEN, Math.floor(v) || 2)))} />
            <NumberField label="Eerste huisnummer" value={startNummer} decimals={0} step={1} min={1} onChange={(v) => setStartNummer(Math.max(1, Math.floor(v) || 1))} />
          </div>
          <p className="rounded-xl bg-sand-50 px-3.5 py-3 text-[0.85rem] leading-snug text-ink-soft ring-1 ring-sand-200">
            Woning {getal(startNummer, 0)} tot en met {getal(startNummer + aantal - 1, 0)} · sjabloon {getal(p.afmetingen.lengte)} × {getal(p.afmetingen.breedte)} m ·{' '}
            {euro(totaal)} per woning
            {berekening.inkoop.prijsStatus.voorbeeld > 0 && berekening.inkoop.prijsStatus.eigen === 0 ? ' met voorbeeldprijzen' : ''}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Button onClick={start}>Maak {aantal} woningen</Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Annuleren
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
