import { useMemo, useState } from 'react'
import { ChartNoAxesColumn } from 'lucide-react'
import { AdminTabs } from '../components/AdminTabs'
import { Card, CardHeader, LeegStaat, Notice, PageTitle, Stat } from '../components/ui'
import { useFacturen } from '../lib/factuurStore'
import { useProjecten } from '../lib/store'
import { usePrijsBron } from '../lib/prijsStore'
import { useEigenArtikelen } from '../lib/eigenArtikelen'
import { berekenAlles } from '../lib/useCalc'
import { euro } from '../lib/format'
import { vandaag } from '../lib/planning'
import { maakOverzicht, maandNaam, projectCijfers, somMaanden, type ProjectCijfers } from '../lib/overzicht'

/** Overzicht over alle projecten: omzet, ontvangen, openstaand en geschatte marge per maand. Alles uit gegevens die al in de app staan. */
export function Overzicht() {
  const facturen = useFacturen()
  const projecten = useProjecten()
  const bron = usePrijsBron()
  const artikelen = useEigenArtikelen()
  const nu = vandaag()
  const cijfers = useMemo(() => {
    const m = new Map<string, ProjectCijfers>()
    const gebruikt = new Set(facturen.map((f) => f.projectId))
    for (const p of projecten) {
      if (!gebruikt.has(p.id)) continue
      try {
        m.set(p.id, projectCijfers(p, berekenAlles(p, bron, artikelen)))
      } catch {
        /* project niet door te rekenen: geen marge-schatting */
      }
    }
    return m
  }, [facturen, projecten, bron, artikelen])
  const o = useMemo(() => maakOverzicht(facturen, cijfers, nu), [facturen, cijfers, nu])
  const jaren = [...new Set(o.maanden.map((m) => m.maand.slice(0, 4)))].sort().reverse()
  const [gekozen, setGekozen] = useState<string | null>(null)
  const jaar = gekozen && jaren.includes(gekozen) ? gekozen : jaren[0] ?? String(new Date().getFullYear())
  const maanden = o.maanden.filter((m) => m.maand.startsWith(jaar))
  const som = somMaanden(maanden)
  const max = Math.max(1, ...maanden.map((m) => Math.abs(m.omzet)))

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
      <AdminTabs actief="overzicht" />
      <PageTitle eyebrow="Administratie" title="Overzicht" sub="Omzet, betalingen en marge per maand, over al je projecten. Alles komt uit je facturen en projecten; er hoeft niets bij." />

      {o.maanden.length === 0 ? (
        <Card className="mt-6">
          <LeegStaat icon={<ChartNoAxesColumn className="h-5 w-5" />} titel="Nog niets te tonen" tekst="Zodra je een factuur verstuurd hebt (status Verzonden of Betaald) verschijnt hier je omzet per maand." />
        </Card>
      ) : (
        <>
          {jaren.length > 1 && (
            <div className="mt-6 flex gap-2" role="group" aria-label="Jaar">
              {jaren.map((j) => (
                <button
                  key={j}
                  type="button"
                  aria-pressed={j === jaar}
                  onClick={() => setGekozen(j)}
                  className={`h-9 rounded-full px-4 text-[0.84rem] font-medium ring-1 ring-inset ${j === jaar ? 'bg-ink text-sand-50 ring-ink' : 'bg-white/70 text-ink-soft ring-sand-300'}`}
                >
                  {j}
                </button>
              ))}
            </div>
          )}
          <Card className="mt-4 grid grid-cols-2 gap-5 p-5 sm:p-6" data-testid="overzicht-stats">
            <Stat label={`Omzet ${jaar}`} value={euro(som.omzet)} sub="excl. btw, verzonden en betaald" />
            <Stat label="Ontvangen" value={euro(som.ontvangen)} sub="incl. btw, betaald dit jaar" />
            <Stat label="Openstaand" value={euro(o.open)} sub="incl. btw, nu nog te ontvangen" />
            <Stat label="Te laat" value={<span className={o.aantalTeLaat ? 'text-rust' : ''}>{euro(o.teLaat)}</span>} sub={`${o.aantalTeLaat} ${o.aantalTeLaat === 1 ? 'factuur' : 'facturen'} over de vervaldatum`} />
            <div className="col-span-2 border-t border-sand-200 pt-4">
              <Stat label={`Geschatte marge ${jaar}`} value={euro(som.marge)} sub={som.omzet > 0 ? `marge + arbeid, ${Math.round((som.marge / som.omzet) * 100)}% van de omzet, excl. btw` : 'marge + arbeid, excl. btw'} />
            </div>
          </Card>

          <Card className="mt-5 overflow-hidden">
            <CardHeader title="Per maand" sub="Nieuwste bovenaan" />
            <ul className="divide-y divide-sand-200" data-testid="overzicht-maanden">
              {maanden.map((m) => (
                <li key={m.maand} className="px-5 py-4 sm:px-6" data-testid={`maand-${m.maand}`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-semibold text-ink capitalize">{maandNaam(m.maand)}</p>
                    <p className="tabnum font-semibold text-ink">{euro(m.omzet)}</p>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand-100" aria-hidden>
                    <div className="h-full rounded-full bg-gold-400" style={{ width: `${Math.max(2, (Math.max(0, m.omzet) / max) * 100)}%` }} />
                  </div>
                  <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1 text-[0.8rem] text-ink-soft sm:grid-cols-4">
                    <div><dt className="text-ink-muted">Ontvangen</dt><dd className="tabnum font-medium text-ink">{euro(m.ontvangen)}</dd></div>
                    <div><dt className="text-ink-muted">Open</dt><dd className="tabnum font-medium text-ink">{euro(m.open)}</dd></div>
                    <div><dt className="text-ink-muted">Te laat</dt><dd className={`tabnum font-medium ${m.teLaat ? 'text-rust' : 'text-ink'}`}>{euro(m.teLaat)}</dd></div>
                    <div><dt className="text-ink-muted">Marge + arbeid</dt><dd className="tabnum font-medium text-ink">{euro(m.marge)}</dd></div>
                  </dl>
                </li>
              ))}
            </ul>
          </Card>

          {o.openPerKlant.length > 0 && (
            <Card className="mt-5 overflow-hidden">
              <CardHeader title="Nog te ontvangen per klant" sub="Incl. btw" />
              <ul className="divide-y divide-sand-200" data-testid="open-per-klant">
                {o.openPerKlant.map((k) => (
                  <li key={k.klant} className="flex items-baseline justify-between gap-3 px-5 py-3.5 sm:px-6">
                    <span className="min-w-0 truncate text-ink">{k.klant}</span>
                    <span className="tabnum shrink-0 text-right font-semibold text-ink">
                      {euro(k.bedrag)}
                      {k.teLaat > 0 && <span className="block text-[0.72rem] font-medium text-rust">waarvan {euro(k.teLaat)} te laat</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Notice tone="sage" title="Hoe rekenen we de marge?" className="mt-5">
            De marge is een schatting: je marge op materiaal plus je arbeid, zoals op de margekaart van het project, naar het deel van het project dat je gefactureerd hebt (excl. btw). Een creditnota haalt het weer af. Concepten tellen niet mee. Voor je aangifte gebruik je de facturen zelf of het kwartaaloverzicht bij Facturen.
          </Notice>
        </>
      )}
    </div>
  )
}
