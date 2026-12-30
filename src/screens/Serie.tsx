/**
 * Serie-overzicht: alle woningen met dezelfde maten op één scherm, met status,
 * prijs per woning, prijsverschil t.o.v. het sjabloon en het serietotaal.
 * Elke woning blijft een gewoon project met een eigen offerte.
 */
import { useMemo, useState } from 'react'
import { ArrowLeft, Building2, FileText, Plus, Ruler } from 'lucide-react'
import { Badge, Button, Card, NumberField, PageTitle, TextField } from '../components/ui'
import { toast } from '../components/Toast'
import { uid } from '../lib/defaults'
import { useEigenArtikelen } from '../lib/eigenArtikelen'
import { euro } from '../lib/format'
import { bewaarProjectKopie, kopieerProject } from '../lib/projectKopie'
import { usePrijsBron } from '../lib/prijsStore'
import { ga } from '../lib/router'
import {
  SERIE_STATUS_LABEL,
  metAfwijking,
  prijsVerschil,
  serieStatusVan,
  serieTotalen,
  serieWoningen,
  woningTotaal,
} from '../lib/serie'
import { projectStore, useProjecten } from '../lib/store'
import type { Project, SerieStatus } from '../lib/types'
import { berekenAlles } from '../lib/useCalc'
import { indicatieTotaal } from '../lib/voorbeeldMaten'

const STATUS_TONE: Record<SerieStatus, 'sand' | 'gold' | 'sage' | 'ink'> = {
  'te-meten': 'sand',
  'offerte-klaar': 'gold',
  getekend: 'sage',
  'in-uitvoering': 'ink',
  klaar: 'sage',
}

interface WoningPrijs {
  totaal: number
  label: 'EIGEN PRIJS' | 'VOORBEELDPRIJS' | 'DEELS EIGEN PRIJS'
}

export function SerieScherm({ id }: { id: string }) {
  const alle = useProjecten()
  const bron = usePrijsBron()
  const artikelen = useEigenArtikelen()
  const woningen = useMemo(() => serieWoningen(alle, id), [alle, id])
  const [afwijkingVoor, setAfwijkingVoor] = useState<string | null>(null)
  const [afwijkingTekst, setAfwijkingTekst] = useState('')
  const [afwijkingBedragInvoer, setAfwijkingBedragInvoer] = useState(0)

  const prijzen = useMemo(() => {
    const map = new Map<string, WoningPrijs>()
    for (const w of woningen) {
      const b = berekenAlles(w, bron, artikelen)
      const { eigen, voorbeeld } = b.inkoop.prijsStatus
      map.set(w.id, {
        totaal: woningTotaal(indicatieTotaal(w, b), w),
        label: voorbeeld === 0 ? 'EIGEN PRIJS' : eigen === 0 ? 'VOORBEELDPRIJS' : 'DEELS EIGEN PRIJS',
      })
    }
    return map
  }, [woningen, bron, artikelen])

  if (!woningen.length) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="text-3xl font-semibold">Serie niet gevonden</h1>
        <p className="mt-2 text-sm text-ink-muted">Deze serie bestaat niet (meer) op dit apparaat.</p>
        <Button className="mt-6" onClick={() => ga('/')}>
          Naar projecten
        </Button>
      </div>
    )
  }

  const totalen = serieTotalen(woningen.map((w) => prijzen.get(w.id)?.totaal ?? 0))
  const naam = woningen[0].serie?.naam ?? 'Serie'
  const sjabloon = woningen.find((w) => !w.serie?.bronId) ?? woningen[0]

  const zetStatus = (w: Project, status: SerieStatus) =>
    projectStore.werkBij(w.id, (x) => ({ ...x, serie: x.serie ? { ...x.serie, status } : x.serie }))

  const bewaarAfwijking = (w: Project) => {
    if (!afwijkingTekst.trim() || afwijkingBedragInvoer === 0) {
      toast('Vul een omschrijving en een bedrag in', 'fout')
      return
    }
    projectStore.werkBij(w.id, (x) => metAfwijking(x, afwijkingTekst, afwijkingBedragInvoer))
    setAfwijkingVoor(null)
    setAfwijkingTekst('')
    setAfwijkingBedragInvoer(0)
    toast(`Afwijking vastgelegd bij ${w.serie?.woning}`)
  }

  const voegWoningToe = () => {
    const hoogste = Math.max(...woningen.map((w) => Number(/(\d+)\s*$/.exec(w.serie?.woning ?? '')?.[1] ?? 0)))
    const kopie = kopieerProject(sjabloon, { id: uid() })
    const woning: Project = {
      ...kopie,
      naam: `${naam} · Woning ${hoogste + 1}`,
      klant: sjabloon.klant,
      klantId: sjabloon.klantId,
      adres: sjabloon.adres,
      serie: {
        id,
        naam,
        woning: `Woning ${hoogste + 1}`,
        bronId: sjabloon.id,
        status: 'te-meten',
        ...(sjabloon.serie?.basisTotaal != null ? { basisTotaal: sjabloon.serie.basisTotaal } : {}),
      },
    }
    bewaarProjectKopie(sjabloon, woning)
    toast(`Woning ${hoogste + 1} toegevoegd aan de serie`)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
      <button type="button" onClick={() => ga('/')} className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Projecten
      </button>
      <PageTitle
        eyebrow="Serie-werk"
        title={naam}
        sub={`${totalen.aantal} woningen met hetzelfde sjabloon. Elke woning heeft een eigen offerte die de klant via WhatsApp kan tekenen wanneer het hem uitkomt.`}
      />

      <Card className="mt-6 p-5" data-testid="serie-totalen">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[0.74rem] font-semibold tracking-wider text-ink-muted uppercase">Serietotaal incl. btw</p>
            <p className="tabnum text-[1.9rem] leading-tight font-semibold text-ink">{euro(totalen.totaal)}</p>
          </div>
          <div className="text-right">
            <p className="text-[0.74rem] font-semibold tracking-wider text-ink-muted uppercase">Gemiddeld per woning</p>
            <p className="tabnum text-[1.25rem] leading-tight font-semibold text-ink">{euro(totalen.gemiddeld)}</p>
          </div>
        </div>
        <Button variant="secondary" size="sm" className="mt-4" icon={<Plus className="h-4 w-4" />} onClick={voegWoningToe}>
          Woning toevoegen
        </Button>
      </Card>

      <div className="mt-5 space-y-3">
        {woningen.map((w) => {
          const prijs = prijzen.get(w.id)
          const status = serieStatusVan(w)
          const verschil = prijs ? prijsVerschil(w, prijs.totaal) : undefined
          return (
            <Card key={w.id} className="p-4 sm:p-5" data-testid="serie-woning">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                    <Building2 className="h-4 w-4 text-gold-700" /> {w.serie?.woning}
                    <Badge tone={STATUS_TONE[status]}>{SERIE_STATUS_LABEL[status]}</Badge>
                    {w.serie?.afwijking && <Badge tone="gold">Afwijking</Badge>}
                  </p>
                  {w.serie?.afwijking && <p className="mt-1 text-[0.83rem] text-ink-muted">{w.serie.afwijking}</p>}
                </div>
                <div className="text-right">
                  <p className="tabnum text-[1.15rem] leading-tight font-semibold text-ink">{prijs ? euro(prijs.totaal) : '—'}</p>
                  <p className={`text-[0.68rem] font-bold tracking-wider ${prijs?.label === 'VOORBEELDPRIJS' ? 'text-gold-700' : 'text-ink-muted'}`}>{prijs?.label}</p>
                  {verschil != null && verschil !== 0 && (
                    <p className="tabnum text-[0.8rem] font-medium text-ink-soft">
                      {verschil > 0 ? '+' : '−'} {euro(Math.abs(verschil))} t.o.v. sjabloon
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <label className="sr-only" htmlFor={`status-${w.id}`}>
                  Status {w.serie?.woning}
                </label>
                <select
                  id={`status-${w.id}`}
                  className="h-11 rounded-xl border border-sand-300 bg-white/90 px-3 text-[0.88rem] focus:border-gold-400 focus:outline-none"
                  value={status}
                  onChange={(e) => zetStatus(w, e.target.value as SerieStatus)}
                >
                  {(Object.keys(SERIE_STATUS_LABEL) as SerieStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {SERIE_STATUS_LABEL[s]}
                    </option>
                  ))}
                </select>
                <Button variant="secondary" size="sm" icon={<Ruler className="h-4 w-4" />} onClick={() => ga(`/project/${w.id}/opmeten`)}>
                  Opmeten
                </Button>
                <Button variant="secondary" size="sm" icon={<FileText className="h-4 w-4" />} onClick={() => ga(`/project/${w.id}/offerte`)}>
                  Offerte
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setAfwijkingVoor(afwijkingVoor === w.id ? null : w.id)
                    setAfwijkingTekst('')
                    setAfwijkingBedragInvoer(0)
                  }}
                >
                  Afwijking invoeren
                </Button>
              </div>

              {afwijkingVoor === w.id && (
                <div className="mt-4 space-y-3 rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-200" data-testid="serie-afwijking">
                  <p className="text-[0.88rem] font-semibold text-ink">Alleen het verschil met het sjabloon</p>
                  <TextField label="Wat is er anders?" value={afwijkingTekst} onChange={setAfwijkingTekst} placeholder="Bijv. andere kraan" />
                  <NumberField
                    label="Prijsverschil incl. btw (negatief = goedkoper)"
                    unit="€"
                    value={afwijkingBedragInvoer}
                    min={-100000}
                    onChange={setAfwijkingBedragInvoer}
                    hint="Komt als meer-/minderwerkbon op deze woning te staan."
                  />
                  <div className="flex flex-wrap gap-2.5">
                    <Button size="sm" onClick={() => bewaarAfwijking(w)}>
                      Afwijking vastleggen
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setAfwijkingVoor(null)}>
                      Annuleren
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
