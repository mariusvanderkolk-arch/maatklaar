/**
 * Deelbare getekende-offertekaart: verschijnt zodra de offerte getekend is
 * (of er een akkoord is vastgelegd) en blijft daarna bij het project staan.
 * De vakman maakt er een afbeelding van en deelt hem zelf, bijvoorbeeld in
 * een bouwgroep of via WhatsApp. Standaard zonder bedrag, klantnaam of adres.
 */
import { useMemo, useRef, useState } from 'react'
import { Download, Share2 } from 'lucide-react'
import { Button, Card, Switch } from './ui'
import { LogoMark } from './Logo'
import { OntwerpPlan } from './ontwerp/OntwerpPlan'
import { toast } from './Toast'
import { track } from '../lib/analytics'
import { uitCompact } from '../lib/ontwerp/model'
import type { OfferteData } from '../lib/offerte'
import { isGetekend, kaartBestandsnaam, kaartDeelTekst, maakKaartGegevens, STANDAARD_KAART_OPTIES, type KaartOpties } from '../lib/offerteKaart'
import { maakKaartPng } from '../lib/offerteKaartBeeld'
import { downloadDataUrl, planNaarPng } from '../lib/svgPng'
import type { Project } from '../lib/types'

export function OfferteKaart({ p, d, beeld3d }: { p: Project; d: OfferteData; beeld3d?: string | null }) {
  const [opties, setOpties] = useState<KaartOpties>(STANDAARD_KAART_OPTIES)
  const [bezig, setBezig] = useState(false)
  const planRef = useRef<SVGSVGElement>(null)
  const ontwerp = useMemo(() => (d.ow ? uitCompact(d.ow) : null), [d.ow])
  if (!isGetekend(p)) return null
  const g = maakKaartGegevens(p, d.bedrijf.naam ?? '', d.totaal, opties)

  const maakPng = async (): Promise<string> => {
    const planPng = ontwerp && planRef.current ? await planNaarPng(planRef.current, 1200, '#FFFFFF').catch(() => null) : null
    return maakKaartPng(g, planPng, beeld3d ?? null)
  }

  const deel = async () => {
    setBezig(true)
    try {
      const png = await maakPng()
      const blob = await (await fetch(png)).blob()
      const bestand = new File([blob], kaartBestandsnaam(p), { type: 'image/png' })
      track('offerte_shared')
      if (navigator.canShare?.({ files: [bestand] })) {
        await navigator.share({ files: [bestand], title: g.titel, text: kaartDeelTekst(g) })
        toast('Kaart gedeeld')
      } else {
        downloadDataUrl(kaartBestandsnaam(p), png)
        toast('Kaart gedownload, deel hem waar je wilt')
      }
    } catch (e) {
      if ((e as DOMException)?.name !== 'AbortError') toast('Kaart maken lukte niet. Probeer het opnieuw.', 'fout')
    } finally {
      setBezig(false)
    }
  }

  const download = async () => {
    setBezig(true)
    try {
      downloadDataUrl(kaartBestandsnaam(p), await maakPng())
      toast('Kaart gedownload')
    } catch {
      toast('Kaart maken lukte niet. Probeer het opnieuw.', 'fout')
    } finally {
      setBezig(false)
    }
  }

  return (
    <Card className="no-print p-5" data-testid="offertekaart">
      <p className="text-[0.98rem] font-semibold">Deel je getekende offerte</p>
      <p className="mt-0.5 text-[0.82rem] leading-snug text-ink-muted">
        Maak een kaart van dit trotse moment en deel hem in een bouwgroep of via WhatsApp. Standaard zonder bedrag, klantnaam of adres. Jij beslist wat erop staat.
      </p>

      {/* voorbeeld van de kaart */}
      <div className="mt-4 overflow-hidden rounded-2xl bg-[#FBF8F2] ring-1 ring-sand-200" data-testid="offertekaart-voorbeeld">
        <div className="flex items-center gap-2.5 bg-ink px-4 py-3">
          <LogoMark className="h-8 w-8 shrink-0" />
          <span className="font-display text-[1.05rem] font-extrabold text-white">Maatklaar</span>
          <span className="ml-auto grid h-8 w-8 place-items-center rounded-full bg-gold-400 font-bold text-ink" aria-hidden="true">✓</span>
        </div>
        <div className="px-4 py-4">
          <p className="font-display text-[1.45rem] leading-tight font-extrabold text-ink">Offerte getekend<br />met Maatklaar</p>
          <p className="mt-2.5 inline-block rounded-full bg-gold-400 px-3 py-1 text-[0.82rem] font-bold text-ink">
            {g.datumTekst ? `${g.klus} · ${g.datumTekst}` : g.klus}
          </p>
          {g.bedrijfNaam && <p className="mt-2.5 font-bold text-ink">{g.bedrijfNaam}</p>}
          {g.bedragTekst && <p className="tabnum mt-1 text-[1.15rem] font-extrabold text-ink">{g.bedragTekst}</p>}
          {(ontwerp || beeld3d) && (
            <div className={`mt-3 grid gap-2 ${ontwerp && beeld3d ? 'grid-cols-2' : ''}`}>
              {ontwerp && (
                <figure className="overflow-hidden rounded-xl bg-white ring-1 ring-sand-200">
                  <OntwerpPlan kamer={ontwerp.kamer} ontwerp={ontwerp.ontwerp} svgRef={planRef} className="block h-auto w-full" titel="Plattegrond" />
                  <figcaption className="bg-ink px-2.5 py-1 text-[0.7rem] font-bold text-white">Plattegrond</figcaption>
                </figure>
              )}
              {beeld3d && (
                <figure className="overflow-hidden rounded-xl bg-white ring-1 ring-sand-200">
                  <img src={beeld3d} alt="3D-ontwerp" className="block h-full w-full object-cover" />
                  <figcaption className="bg-ink px-2.5 py-1 text-[0.7rem] font-bold text-white">3D-ontwerp</figcaption>
                </figure>
              )}
            </div>
          )}
          <div className="duimstok mt-4 rounded-full" aria-hidden="true" />
          <div className="mt-2.5 flex items-center gap-2.5">
            <LogoMark className="h-8 w-8 shrink-0" />
            <span className="leading-tight">
              <span className="block text-[0.82rem] font-bold text-ink">{g.merkregel}</span>
              <span className="block text-[0.72rem] text-ink-muted">{g.merkzin}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-2">
        <label className="flex items-center justify-between gap-3 rounded-xl bg-sand-50 px-3.5 py-3 ring-1 ring-sand-200">
          <span className="text-sm font-medium">Mijn bedrijfsnaam erop</span>
          <Switch checked={opties.bedrijf} onChange={(v) => setOpties((o) => ({ ...o, bedrijf: v }))} label="Bedrijfsnaam op de kaart" />
        </label>
        <label className="flex items-center justify-between gap-3 rounded-xl bg-sand-50 px-3.5 py-3 ring-1 ring-sand-200">
          <span className="text-sm font-medium">Bedrag erop</span>
          <Switch checked={opties.bedrag} onChange={(v) => setOpties((o) => ({ ...o, bedrag: v }))} label="Bedrag op de kaart" />
        </label>
      </div>
      <p className="mt-2 text-[0.74rem] leading-snug text-ink-muted">Klantnaam en adres komen nooit op de kaart.</p>

      <div className="mt-4 grid gap-2">
        <Button variant="gold" size="lg" className="w-full" icon={<Share2 className="h-4 w-4" />} disabled={bezig} onClick={() => void deel()} data-testid="deel-offertekaart">
          {bezig ? 'Kaart maken…' : 'Deel kaart'}
        </Button>
        <Button variant="secondary" icon={<Download className="h-4 w-4" />} disabled={bezig} onClick={() => void download()} data-testid="download-offertekaart">
          Download kaart
        </Button>
      </div>
    </Card>
  )
}
