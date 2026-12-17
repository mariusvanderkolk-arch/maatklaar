import { useEffect, useMemo } from 'react'
import { ArrowLeft, Check, Printer, TriangleAlert } from 'lucide-react'
import { Button, Card, Notice } from '../components/ui'
import { merkregelAan, useBedrijf } from '../lib/bedrijf'
import { MerkVoet } from '../components/MerkVoet'
import { merkPoort } from '../lib/merkVraag'
import { useFacturen } from '../lib/factuurStore'
import { useProject } from '../lib/store'
import { useFotoUrl } from '../lib/photos'
import { useBerekening } from '../lib/useCalc'
import { maakOfferteData } from '../lib/offerteMaken'
import { datumNl } from '../lib/offerte'
import { ruimte } from '../lib/ruimtes'
import { euro, formatDatum } from '../lib/format'
import { vandaag } from '../lib/planning'
import { ga } from '../lib/router'
import { dossierTitel, maakDossier } from '../lib/opleverdossier'
import { klantVoorProject } from '../lib/klanten'
import { getekend } from '../lib/oplevering'
import type { Project } from '../lib/types'

const dag = (iso: string) => datumNl(iso.slice(0, 10))
const tijdstip = (iso: string) => formatDatum({ day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }, new Date(iso))

export function Opleverdossier({ id }: { id: string }) {
  const p = useProject(id)
  if (!p)
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-3xl font-semibold">Project niet gevonden</h1>
        <Button className="mt-6" onClick={() => ga('/')}>Naar projecten</Button>
      </div>
    )
  return <DossierPagina p={p} />
}

function DossierPagina({ p }: { p: Project }) {
  const bedrijf = useBedrijf()
  const facturen = useFacturen()
  const b = useBerekening(p)
  const nu = vandaag()
  const d = useMemo(() => maakDossier(p, facturen, nu), [p, facturen, nu])
  const klant = klantVoorProject(p.id)
  const offerte = useMemo(() => {
    try {
      return maakOfferteData(p, b, bedrijf, datumNl)
    } catch {
      return null
    }
  }, [p, b, bedrijf])
  const o = p.oplevering
  useEffect(() => {
    const oud = document.title
    document.title = dossierTitel(p)
    return () => {
      document.title = oud
    }
  }, [p])
  const kop = (t: string) => <h2 className="mt-8 mb-3 border-b border-sand-300 pb-1.5 text-[1.05rem] font-semibold text-ink">{t}</h2>
  const rij = (l: string, w?: string | null) => (w ? (
    <div className="flex gap-3 py-1 text-[0.9rem]"><dt className="w-36 shrink-0 text-ink-muted">{l}</dt><dd className="min-w-0 break-words text-ink">{w}</dd></div>
  ) : null)

  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10" data-testid="opleverdossier">
      <div className="no-print mb-5">
        <button type="button" onClick={() => ga(`/project/${p.id}/oplevering`)} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> Terug naar oplevering
        </button>
        <div className="flex flex-wrap gap-2">
          <Button icon={<Printer className="h-4 w-4" />} onClick={() => merkPoort(() => setTimeout(() => window.print(), 80))} data-testid="dossier-pdf">Opslaan als PDF / afdrukken</Button>
        </div>
        <p className="mt-2 text-[0.8rem] text-ink-muted">Kies in het afdrukvenster “Opslaan als PDF”. Het dossier bestaat alleen op je eigen apparaat; je deelt het zelf (bijvoorbeeld als bijlage in een mail of WhatsApp-bericht).</p>
        {d.hiaten.length > 0 && (
          <Notice tone="gold" title="Nog niet compleet" className="mt-4">
            <ul className="list-disc space-y-0.5 pl-4">{d.hiaten.map((h) => <li key={h}>{h}</li>)}</ul>
          </Notice>
        )}
      </div>

      <Card className="print-plain p-5 sm:p-8">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[0.75rem] font-semibold uppercase tracking-[0.2em] text-gold-600">Opleverdossier</p>
            <h1 className="mt-1 text-[1.7rem] leading-tight font-semibold" data-testid="dossier-titel">{p.naam || 'Project'}</h1>
            <p className="mt-1 text-[0.9rem] text-ink-muted">{[p.klant, p.adres].filter(Boolean).join(' · ') || 'Geen klant ingevuld'}</p>
          </div>
          {bedrijf.logo && <img src={bedrijf.logo} alt="" className="max-h-14 max-w-36 shrink-0 object-contain" />}
        </header>

        {kop('Project')}
        <dl>
          {rij('Opdrachtgever', p.klant)}
          {rij('Adres', p.adres)}
          {rij('Telefoon', klant?.telefoon)}
          {rij('Btw-id klant', klant?.btw)}
          {rij('Soort klus', ruimte(p.type).label)}
          {rij('Uitgevoerd door', [bedrijf.naam, bedrijf.telefoon].filter(Boolean).join(' · '))}
          {rij('KvK', bedrijf.kvk)}
          {rij('Opleverdatum', o ? dag(o.datum) : null)}
          {rij('Uitvoering', p.offerte?.uitvoering)}
        </dl>

        {kop('Offerte en akkoord')}
        <dl>
          {rij('Offertenummer', p.offerte?.nummer && p.offerte.nummer !== '—' ? p.offerte.nummer : null)}
          {rij('Offertedatum', p.offerte?.datum ? dag(p.offerte.datum) : null)}
          {rij('Offertebedrag', offerte ? `${euro(offerte.totaal)} incl. btw` : null)}
          {rij('Prijsafspraak', p.offerte?.prijsSoort ? { indicatief: 'Indicatieve raming', richt: 'Richtprijs (max. 10% hoger zonder toestemming)', vast: 'Vaste prijs' }[p.offerte.prijsSoort] : null)}
        </dl>
        {d.akkoord ? (
          <div className="avoid-break mt-3 rounded-xl p-4 ring-1 ring-sand-200" data-testid="dossier-akkoord">
            <p className="flex items-center gap-1.5 text-[0.9rem] font-semibold"><Check className="h-4 w-4 text-sage-700" aria-hidden /> Akkoord van {d.akkoord.naam}</p>
            <p className="text-[0.82rem] text-ink-muted">{d.akkoord.soort === 'digitaal' ? `Digitaal getekend op ${tijdstip(d.akkoord.datum)}` : `Vastgelegd door de aannemer op ${dag(d.akkoord.datum)}`}</p>
            {d.akkoord.handtekening && <img src={d.akkoord.handtekening} alt={`Handtekening ${d.akkoord.naam}`} className="mt-2 h-16 object-contain object-left" />}
          </div>
        ) : (
          <p className="mt-3 text-[0.88rem] text-ink-muted">Geen akkoord op de offerte vastgelegd.</p>
        )}

        {d.meerwerk.length > 0 && (
          <>
            {kop('Meer- en minderwerk')}
            <ul className="divide-y divide-sand-200 text-[0.9rem]" data-testid="dossier-meerwerk">
              {d.meerwerk.map((m) => (
                <li key={m.bon} className="avoid-break flex items-baseline justify-between gap-3 py-2">
                  <span className="min-w-0">
                    <span className="font-medium">{m.bon}</span> · {m.omschrijving}
                    <span className="block text-[0.78rem] text-ink-muted">{dag(m.datum)} · {m.getekend ? 'getekend door de klant' : 'niet getekend'}</span>
                  </span>
                  <span className="tabnum shrink-0 font-semibold">{m.bedrag > 0 ? '+ ' : m.bedrag < 0 ? '− ' : ''}{euro(Math.abs(m.bedrag))}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-right text-[0.88rem] text-ink-soft">Totaal meer- en minderwerk: <strong className="tabnum">{d.meerwerkTotaal < 0 ? '− ' : ''}{euro(Math.abs(d.meerwerkTotaal))}</strong> incl. btw</p>
          </>
        )}

        {kop('Oplevering')}
        {o ? (
          <>
            <p className="text-[0.9rem] text-ink-soft" data-testid="dossier-oplever-samenvatting">
              {o.punten.filter((x) => x.status === 'goed').length} van {o.punten.length} onderdelen in orde
              {d.restpunten.length ? `, ${d.restpunten.length} ${d.restpunten.length === 1 ? 'restpunt' : 'restpunten'} (${d.openRestpunten} nog open)` : ', geen restpunten'}.
            </p>
            {d.restpunten.length > 0 && (
              <ul className="mt-3 space-y-3" data-testid="dossier-restpunten">
                {d.restpunten.map((x) => (
                  <li key={x.id} className="avoid-break flex gap-3 rounded-xl p-3 ring-1 ring-sand-200">
                    {x.fotoId && <DossierFoto id={x.fotoId} alt={`Restpunt ${x.onderdeel}`} klein />}
                    <div className="min-w-0 text-[0.9rem]">
                      <p className="flex items-center gap-1.5 font-medium">
                        {x.afgerondOp ? <Check className="h-4 w-4 text-sage-700" aria-hidden /> : <TriangleAlert className="h-4 w-4 text-gold-600" aria-hidden />}
                        {x.onderdeel}
                      </p>
                      <p className="text-ink-soft">{x.notitie?.trim() || 'Geen omschrijving'}</p>
                      <p className="text-[0.78rem] text-ink-muted">{x.afgerondOp ? `Afgerond op ${dag(x.afgerondOp)}` : x.uiterlijk ? `Open, uiterlijk ${dag(x.uiterlijk)}` : 'Open'}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {o.opmerking?.trim() && <p className="mt-3 text-[0.9rem]"><span className="text-ink-muted">Opmerking: </span>{o.opmerking.trim()}</p>}
            <div className="mt-4 grid gap-3 sm:grid-cols-2" data-testid="dossier-handtekeningen">
              {(['aannemer', 'klant'] as const).map((w) => (
                <div key={w} className="avoid-break rounded-xl p-4 ring-1 ring-sand-200">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">{w === 'aannemer' ? 'Aannemer' : 'Opdrachtgever'}</p>
                  {o[w] ? (
                    <>
                      <img src={o[w]!.handtekening} alt={`Handtekening ${o[w]!.naam}`} className="mt-2 h-20 w-full object-contain object-left" />
                      <p className="text-[0.9rem] font-medium">{o[w]!.naam}</p>
                      <p className="text-[0.76rem] text-ink-muted">{tijdstip(o[w]!.op)}</p>
                    </>
                  ) : (
                    <p className="mt-6 text-[0.85rem] text-ink-muted">Nog niet getekend</p>
                  )}
                </div>
              ))}
            </div>
            {!getekend(o) && <p className="mt-2 text-[0.8rem] text-ink-muted">Dit opleverrapport is nog niet door beide partijen getekend.</p>}
          </>
        ) : (
          <p className="text-[0.88rem] text-ink-muted">Er is nog geen opleverrapport gemaakt.</p>
        )}

        {d.galerij.length > 0 && (
          <>
            {kop(`Foto’s (${d.galerij.length})`)}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-testid="dossier-fotos">
              {d.galerij.map((f) => (
                <figure key={f.id} className="avoid-break min-w-0">
                  <DossierFoto id={f.id} alt={f.naam || 'Projectfoto'} />
                  {f.naam && <figcaption className="mt-1 truncate text-[0.72rem] text-ink-muted">{f.naam}</figcaption>}
                </figure>
              ))}
            </div>
          </>
        )}

        {d.facturen.length > 0 && (
          <>
            {kop('Facturen')}
            <ul className="divide-y divide-sand-200 text-[0.9rem]" data-testid="dossier-facturen">
              {d.facturen.map((f) => (
                <li key={f.nummer} className="avoid-break flex items-baseline justify-between gap-3 py-2">
                  <span>{f.nummer}{f.credit ? ' (credit)' : ''}<span className="block text-[0.78rem] text-ink-muted">{dag(f.datum)} · {f.status}</span></span>
                  <span className="tabnum font-semibold">{euro(f.bedrag)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-right text-[0.88rem] text-ink-soft">Totaal gefactureerd: <strong className="tabnum">{euro(d.gefactureerd)}</strong> incl. btw</p>
          </>
        )}

        <p className="mt-10 border-t border-sand-300 pt-3 text-[0.72rem] text-ink-muted">Opgemaakt op {dag(nu)} met Maatklaar. Dit dossier is een overzicht van de gegevens in de app; de getekende documenten zelf blijven leidend.</p>
        <MerkVoet aan={merkregelAan(bedrijf)} />
      </Card>
    </div>
  )
}

function DossierFoto({ id, alt, klein }: { id: string; alt: string; klein?: boolean }) {
  const url = useFotoUrl(id)
  if (!url) return <div className={`${klein ? 'h-24 w-32' : 'aspect-[4/3] w-full'} shrink-0 rounded-lg bg-sand-100`} aria-hidden />
  return <img src={url} alt={alt} className={`${klein ? 'h-24 w-32 print:h-32 print:w-44' : 'aspect-[4/3] w-full'} shrink-0 rounded-lg object-cover ring-1 ring-sand-300`} />
}
