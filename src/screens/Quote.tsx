import { offerteControle } from '../lib/offerteControle'
import { OfferteControle } from '../components/OfferteControle'
import { useOffertePoort } from '../lib/useOffertePoort'
import { STANDAARD_AANNAMES, uid } from '../lib/defaults'
import { MeerwerkKaart } from '../components/MeerwerkKaart'
import { SerieKaart } from '../components/SerieKaart'
import { meerwerkFactuurRegels } from '../lib/meerwerk'
import { ArtikelToevoegenKnop } from '../components/Artikelen'
import { VergeetCheck } from '../components/VergeetCheck'
import { MeetControles } from '../components/MeetControles'
import { vergeetLijst } from '../lib/vergeetCheck'
import { bestaandeTekenLink, maakTekenLink, TekenKaart, zelfdeVersie } from '../components/TekenKaart'
import { OfferteKaart } from '../components/OfferteKaart'
import { MAX_QR_LENGTE } from '../lib/qr'
import { reviewStatus } from '../lib/reviews'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BadgeCheck, ChevronDown, CircleAlert, ReceiptText, Building2, Copy, ExternalLink, MessageCircle, Printer, Send } from 'lucide-react'
import { OfferteDocument } from '../components/OfferteDocument'
import { Badge, Button, Card, Notice, NumberField, Switch, TextField } from '../components/ui'
import { toast } from '../components/Toast'
import { nieuwOffertenummer, useBedrijf } from '../lib/bedrijf'
import { formatDatum, isoDatum, kortDatum } from '../lib/format'
import { metVorige, offerteGegevensControle, offerteLink } from '../lib/offerte'
import { isAfwerking } from '../lib/afwerking'
import { maakOfferteData } from '../lib/offerteMaken'
import { vandaag } from '../lib/planning'
import { ga } from '../lib/router'
import { tekenLink } from '../lib/ondertekenen'
import { inkoopTekst, kopieer } from '../lib/share'
import { projectStore } from '../lib/store'
import { useBerekening } from '../lib/useCalc'
import type { OfferteStatus, Project } from '../lib/types'
import type { OfferteData } from '../lib/offerte'
import { track } from '../lib/analytics'
import { offerteWhatsappTekst, openWhatsapp, whatsappUrl } from '../lib/whatsapp'
import { nummerVoorProject } from '../lib/klanten'
import { factuurVanOfferte, useFacturen } from '../lib/factuurStore'
import { useOntwerp } from '../lib/ontwerp/store'
import { use3dBeeld } from '../lib/ontwerp/beeld'
import { factuurBtw, effectieveStatus, STATUS_LABEL } from '../lib/factuur'
import { merkPoort, metMerkKeuze } from '../lib/merkVraag'

const datumIso = (iso: string) => formatDatum({ day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }, isoDatum(iso))

export function Quote({ p }: { p: Project }) {
  const berekening = useBerekening(p)
  const bedrijf = useBedrijf()
  const of = p.offerte ?? {}
  const metArbeid = of.metArbeid ?? true
  const setOfferte = (patch: Partial<OfferteStatus>) => projectStore.werkBij(p.id, (x) => ({ ...x, offerte: { ...x.offerte, ...patch } }))

  useEffect(() => track('offerte_bekeken'), [])
  // Eén keer een offertenummer en -datum toekennen.
  useEffect(() => {
    const actueel = projectStore.alle().find((x) => x.id === p.id)
    if (actueel && !actueel.offerte?.nummer) setOfferte({ nummer: nieuwOffertenummer(), datum: actueel.offerte?.datum ?? vandaag() })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id])

  const ontwerp = useOntwerp(p)
  const beeld3d = use3dBeeld(p.id)
  const data = useMemo(() => maakOfferteData(p, berekening, bedrijf, datumIso, ontwerp), [p, berekening, bedrijf, ontwerp])
  const controle = offerteControle(p, berekening, data)
  const poort = useOffertePoort(controle)
  // herziene offerte: vergelijk met de laatst gedeelde tekenlink-versie (of, als die nog actueel is, met de versie daarvóór)
  const t = of.teken
  const weergave = useMemo(() => metVorige(data, t && !zelfdeVersie(t, data) ? t.code : t?.vorigeCode), [data, t])

  // link + QR onderaan de PDF: altijd naar de online, tekenbare versie
  const [printLink, setPrintLink] = useState<{ url: string; sleutel: string } | null>(null)
  const getekendLink = of.teken?.getekend && zelfdeVersie(of.teken, data) ? tekenLink(of.teken.token) : null
  const pdfLink = getekendLink ?? bestaandeTekenLink(p, data) ?? (printLink?.sleutel === controle.sleutel ? printLink.url : null)
  const [printBezig, setPrintBezig] = useState(false)
  // Eerst de eenmalige merkvoet-vraag aan de vakman, dan pas eruit.
  const drukAf = () => merkPoort((keuze, netGekozen) => void drukAfMet(keuze, netGekozen))
  const drukAfMet = async (keuze: boolean, netGekozen: boolean) => {
    const dataNu = metMerkKeuze(data, keuze)
    track('offerte_printed')
    reviewStatus.telOfferte()
    if (!getekendLink && !bestaandeTekenLink(p, dataNu)) {
      // nog geen tekenlink: maak er één, zodat de QR op papier altijd werkt
      setPrintBezig(true)
      const r = await maakTekenLink(p, dataNu)
      setPrintBezig(false)
      if (!poort.isActueel()) return toast('Offerte gewijzigd. Kies Afdrukken / PDF opnieuw na controle.', 'fout')
      if (r.ok) setPrintLink({ url: r.url, sleutel: controle.sleutel })
      else {
        const gewoon = offerteLink(dataNu)
        setPrintLink(gewoon.length <= MAX_QR_LENGTE ? { url: gewoon, sleutel: controle.sleutel } : null)
        toast('Tekenlink maken lukte niet; de PDF krijgt nu geen tekenbare QR-code.', 'fout')
      }
    }
    // net gekozen? even wachten tot de merkvoet-keuze en QR-voet op de pagina staan
    if (netGekozen) await new Promise((ok) => setTimeout(ok, 80))
    if (!poort.isActueel()) return toast('Offerte gewijzigd. Kies Afdrukken / PDF opnieuw na controle.', 'fout')
    window.print()
  }

  const deel = () => merkPoort((keuze) => void deelMet(keuze))
  const deelMet = async (keuze: boolean) => {
    const dataNu = metMerkKeuze(data, keuze)
    const weergaveNu = metMerkKeuze(weergave, keuze)
    const metV = offerteLink(weergaveNu)
    const url = metV.length < 11500 ? metV : offerteLink(dataNu)
    setOfferte({ gedeeldOp: Date.now() })
    track('offerte_shared')
    reviewStatus.telOfferte()
    const titel = `Offerte ${data.nr}${data.bedrijf.naam ? ` – ${data.bedrijf.naam}` : ''}`
    const tekst = `Beste ${p.klant || 'klant'}, hierbij de offerte voor ${p.naam}. Je kunt hem bekijken en akkoord geven via deze link:`
    if (navigator.share) {
      try {
        await navigator.share({ title: titel, text: tekst, url })
        toast('Offerte-link gedeeld')
        return
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return
      }
    }
    toast((await kopieer(url)) === 'gekopieerd' ? 'Offerte-link gekopieerd' : 'Kopiëren mislukt', 'ok')
  }

  // WhatsApp als hoofdroute: liefst een (korte, tekenbare) tekenlink, anders de gewone offerte-link. Nooit een vast telefoonnummer.
  const [waBezig, setWaBezig] = useState(false)
  const viaWhatsapp = () => merkPoort((keuze) => void viaWhatsappMet(keuze))
  const viaWhatsappMet = async (keuze: boolean) => {
    const dataNu = metMerkKeuze(data, keuze)
    const weergaveNu = metMerkKeuze(weergave, keuze)
    const bestaand = bestaandeTekenLink(p, dataNu)
    // venster meteen openen (binnen de tik), anders blokkeren browsers het na het wachten op de link
    const venster = bestaand ? null : window.open('', '_blank')
    let link = bestaand
    let tekenbaar = true
    if (!link) {
      setWaBezig(true)
      const r = await maakTekenLink(p, dataNu)
      setWaBezig(false)
      if (!poort.isActueel()) {
        venster?.close()
        return toast('Offerte gewijzigd. Kies Stuur via WhatsApp opnieuw na controle.', 'fout')
      }
      if (r.ok) link = r.url
      else {
        const metV = offerteLink(weergaveNu)
        link = metV.length < 11500 ? metV : offerteLink(dataNu)
        tekenbaar = false
        toast('Tekenlink maken lukte niet; je stuurt nu de gewone offerte-link (de klant kan via die link akkoord geven).', 'fout')
      }
    }
    setOfferte({ gedeeldOp: Date.now() })
    track('offerte_shared', { detail: 'whatsapp' })
    reviewStatus.telOfferte()
    openWhatsapp(whatsappUrl(offerteWhatsappTekst(p.klant, p.naam, link, tekenbaar, bedrijf.naam), nummerVoorProject(p.id)), venster)
  }

  const [checksOpen, setChecksOpen] = useState(false)
  const vergeetOpen = vergeetLijst(p).filter((r) => !r.inScope).length
  const checkPunten = vergeetOpen + controle.punten.length
  // Sticky hoofdknop in ProjectScreen (offerte-stap) stuurt dit event: zelfde actie als de deelkaart.
  const whatsappActie = useRef(() => {})
  whatsappActie.current = () => poort.vraag(viaWhatsapp, 'Stuur via WhatsApp')
  useEffect(() => {
    const luister = () => whatsappActie.current()
    window.addEventListener('maatklaar:stuur-whatsapp', luister)
    return () => window.removeEventListener('maatklaar:stuur-whatsapp', luister)
  }, [])

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
      <div className="order-2 lg:order-1">
        <OfferteDocument d={weergave} logo={bedrijf.logo} beeld3d={data.ow ? beeld3d : null} ondertekening={of.teken?.getekend && zelfdeVersie(of.teken, data) ? { ...of.teken.getekend, hash: of.teken.hash } : null} onlineLink={pdfLink} />
      </div>

      <aside className="no-print order-1 space-y-4 lg:sticky lg:top-24 lg:order-2">
        {(berekening.inkoop.prijsStatus?.voorbeeld || !bedrijf.naam) && (
          <div className="space-y-2 rounded-2xl border border-gold-300 bg-gold-100/60 px-4 py-3" data-testid="offerte-banner">
            {berekening.inkoop.prijsStatus?.voorbeeld && (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.85rem] leading-snug text-ink-soft">
                <CircleAlert className="h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
                <span data-testid="offerte-fictief"><strong className="font-semibold text-ink">Voorbeeldprijzen (fictief).</strong> Vul je eigen prijzen in en controleer de maten vóór versturen.</span>
                <button type="button" className="font-semibold text-gold-700 underline-offset-2 hover:underline" onClick={() => ga('/prijzen')}>Eigen prijzen</button>
              </p>
            )}
            {!bedrijf.naam && (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.85rem] leading-snug text-ink-soft">
                <Building2 className="h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
                <span><strong className="font-semibold text-ink">Zet je eigen bedrijf op de offerte</strong> (logo, KvK, btw, IBAN).</span>
                <button type="button" className="font-semibold text-gold-700 underline-offset-2 hover:underline" onClick={() => ga('/instellingen')}>Bedrijfsgegevens</button>
              </p>
            )}
          </div>
        )}

        <Card className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[0.98rem] font-semibold">Delen met de klant</p>
              <p className="mt-0.5 text-[0.82rem] leading-snug text-ink-muted">De klant bekijkt de offerte via een link en kan akkoord geven.</p>
            </div>
            {of.akkoord && (
              <Badge tone="sage">
                <BadgeCheck className="h-3.5 w-3.5" /> Akkoord
              </Badge>
            )}
          </div>
          {!of.gedeeldOp && !of.akkoord && (
            <p className="mt-3 rounded-xl bg-gold-100/60 px-3.5 py-2.5 text-[0.82rem] leading-snug text-ink-soft ring-1 ring-gold-300" data-testid="deel-tip">
              Tip: stuur de offerte meteen via WhatsApp. De klant leest de offerte op zijn telefoon en kan direct akkoord geven, dat scheelt vaak dagen wachten.
            </p>
          )}
          <div className="mt-4 grid gap-2">
            <button
              type="button"
              onClick={() => poort.vraag(viaWhatsapp, 'Stuur via WhatsApp')}
              disabled={waBezig}
              data-testid="stuur-whatsapp"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 font-semibold text-white shadow-sm transition-all duration-150 hover:bg-[#1ebe5a] active:scale-[.98] disabled:opacity-45"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" /> {waBezig ? 'Link maken…' : 'Stuur via WhatsApp'}
            </button>
            <p className="-mt-0.5 text-center text-[0.74rem] leading-snug text-ink-muted" data-testid="stuur-whatsapp-uitleg">Opent WhatsApp met een kant-en-klaar bericht en de link. Jij kiest de klant en verstuurt zelf.</p>
            <Button variant="secondary" icon={<Printer className="h-4 w-4" />} disabled={printBezig} onClick={() => poort.vraag(drukAf, 'Afdrukken / PDF')} data-testid="afdrukken">
              {printBezig ? 'Online link maken…' : 'Afdrukken / PDF'}
            </Button>
            <Button variant="secondary" icon={<Send className="h-4 w-4" />} onClick={() => poort.vraag(deel, 'Offerte-link delen')} data-testid="deel-offerte">
              Deel offerte-link
            </Button>
            <Button variant="secondary" icon={<ExternalLink className="h-4 w-4" />} onClick={() => window.open(offerteLink(data), '_blank', 'noopener')}>
              Bekijk als klant
            </Button>
          </div>
          <p className="mt-3 text-[0.76rem] leading-relaxed text-ink-muted">
            WhatsApp stuurt een tekenlink: de klant kan daarmee bekijken en digitaal tekenen. De offerte-link bevat de offerte zelf, zonder server. Iedereen met een link kan de offerte lezen. Pas je iets aan, deel dan een nieuwe link.
            {of.gedeeldOp ? ` Laatst gedeeld op ${kortDatum(of.gedeeldOp)}.` : ''}
          </p>
          <div className="mt-4 rounded-xl bg-sand-50 px-3.5 py-3 ring-1 ring-sand-200">
            <label className="flex items-center justify-between gap-3 text-sm font-medium">
              Akkoord ontvangen
              <Switch
                checked={Boolean(of.akkoord)}
                label="Akkoord van de klant ontvangen"
                onChange={(v) => setOfferte({ akkoord: v ? { naam: p.klant, datum: vandaag() } : undefined })}
              />
            </label>
            <p className="mt-1 text-[0.74rem] leading-snug text-ink-muted">
              {of.akkoord ? `Vastgelegd op ${datumIso(of.akkoord.datum)}.` : 'Zet aan zodra je het akkoordbericht van de klant hebt ontvangen.'}
            </p>
          </div>
          <TekenKaart p={p} d={data} voorActie={poort.vraag} ingebed />
        </Card>

        {(checkPunten > 0 || poort.wachtend) && (
          <details
            className="group rounded-2xl border border-sand-300/70 bg-paper px-4 py-3"
            open={checksOpen || poort.wachtend}
            onToggle={(e) => setChecksOpen((e.target as HTMLDetailsElement).open)}
            data-testid="offerte-checks"
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-[0.92rem] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              Controles vóór versturen{checkPunten > 0 ? ` (${checkPunten} aandachtspunt${checkPunten === 1 ? '' : 'en'})` : ''}
              <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="mt-3 space-y-4">
              <MeetControles p={p} variant="samenvatting" />
              <VergeetCheck p={p} />
              <OfferteControle controle={controle} poort={poort} projectId={p.id} />
            </div>
          </details>
        )}
        <OfferteKaart p={p} d={data} beeld3d={data.ow ? beeld3d : null} />
        <MeerwerkKaart p={p} d={data} />
        <SerieKaart p={p} />

        <GegevensCheck d={data} voorbeeld={!!p.voorbeeld} verbergKnop={!bedrijf.naam} />
        <Card className="p-5">
          <p className="text-[0.98rem] font-semibold">Offerte-instellingen</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <TextField label="Offertenummer" value={of.nummer ?? ''} onChange={(v) => setOfferte({ nummer: v })} />
            </div>
          </div>
          <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-sand-50 px-3.5 py-3 ring-1 ring-sand-200">
            <span className="text-sm font-medium">Arbeid meenemen</span>
            <Switch checked={metArbeid} onChange={(v) => setOfferte({ metArbeid: v })} label="Arbeid meenemen" />
          </label>
          {metArbeid && (
            <div className="mt-3">
              <NumberField label="Uurtarief (incl. btw)" unit="€" value={p.uurtarief} onChange={(v) => projectStore.werkBij(p.id, (x) => ({ ...x, uurtarief: v }))} />
            </div>
          )}
          {metArbeid && !isAfwerking(p) && (
            <div className="mt-3 rounded-xl bg-sand-50 px-3.5 py-3 ring-1 ring-sand-200">
              <span className="text-sm font-medium">Btw op arbeid</span>
              <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label="Btw op arbeid" data-testid="btw-keuze-arbeid">
                {([21, 9] as const).map((tarief) => {
                  const actief = (p.arbeid9 ? 9 : 21) === tarief
                  return (
                    <button key={tarief} type="button" aria-pressed={actief} data-testid={`btw-arbeid-${tarief}`}
                      onClick={() => { const v = tarief === 9; if (v !== !!p.arbeid9) projectStore.werkBij(p.id, (x) => ({ ...x, arbeid9: v || undefined, uurtarief: Math.round((x.uurtarief * (v ? 1.09 / 1.21 : 1.21 / 1.09)) * 100) / 100 })) }}
                      className={`min-h-11 rounded-xl px-3 py-2 text-left ring-1 ring-inset transition ${actief ? 'bg-ink text-sand-50 ring-ink' : 'bg-white/70 text-ink-soft ring-sand-300 hover:ring-gold-400'}`}>
                      <span className="block text-[0.95rem] font-semibold">{tarief}% btw</span>
                      <span className={`block text-[0.72rem] leading-snug ${actief ? 'text-sand-300' : 'text-ink-muted'}`}>{tarief === 21 ? 'Standaard' : 'Alleen arbeid, woning ouder dan 2 jaar'}</span>
                    </button>
                  )
                })}
              </div>
              <p className="mt-1.5 text-[0.75rem] leading-snug text-ink-muted" data-testid="arbeid9-uitleg">
                {p.arbeid9
                  ? 'Het uurtarief is omgerekend naar 9% btw, zodat je prijs excl. btw gelijk blijft en het totaal daalt. Materialen blijven 21%. Controleer zelf of je klus hiervoor in aanmerking komt.'
                  : 'Standaard 21%. Het verlaagde tarief van 9% geldt alleen voor arbeid bij renovatie of herstel van een woning die ouder is dan 2 jaar. Materialen blijven 21%.'}
              </p>
            </div>
          )}
          <div className="mt-3">
            <span className="mb-1.5 block text-[0.8rem] font-medium text-ink-soft">Soort prijs</span>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Soort prijs">
              {([['indicatief', 'Raming'], ['richt', 'Richtprijs'], ['vast', 'Vaste prijs']] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={(of.prijsSoort ?? 'indicatief') === id}
                  data-testid={`prijssoort-${id}`}
                  onClick={() => setOfferte({ prijsSoort: id })}
                  className={`h-11 rounded-xl text-[0.84rem] font-medium ring-1 ring-inset transition ${(of.prijsSoort ?? 'indicatief') === id ? 'bg-ink text-sand-50 ring-ink' : 'bg-white/70 text-ink-soft ring-sand-300 hover:ring-gold-400'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[0.75rem] leading-snug text-ink-muted">
              {(of.prijsSoort ?? 'indicatief') === 'vast'
                ? 'Je klant kan erop rekenen: de prijs gaat niet omhoog zonder meerwerkbon.'
                : of.prijsSoort === 'richt'
                  ? 'De eindprijs mag maximaal 10% hoger worden. Daarboven moet je je klant tijdig waarschuwen en toestemming vragen.'
                  : 'Een schatting zonder verplichtingen. Voor een offerte die je klant tekent kies je een richtprijs of vaste prijs.'}
            </p>
          </div>
          <div className="mt-3">
            <TextField label="Uitvoering (optioneel)" value={of.uitvoering ?? ''} onChange={(v) => setOfferte({ uitvoering: v.slice(0, 160) })} placeholder="Bijv. start week 12, 5 werkdagen" />
          </div>
          <div className="mt-3">
            <NumberField label="Onvoorzien (stelpost)" unit="%" value={p.onvoorzien ?? 0} min={0} onChange={(v) => projectStore.werkBij(p.id, (x) => ({ ...x, onvoorzien: Math.min(50, Math.max(0, v)) }))} />
          </div>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-[0.8rem] font-medium text-ink-soft">Notities op offerte</span>
            <textarea
              rows={3}
              value={p.notities}
              onChange={(e) => projectStore.werkBij(p.id, (x) => ({ ...x, notities: e.target.value }))}
              className="w-full resize-none rounded-xl border border-sand-300 bg-white/80 px-3.5 py-2.5 text-sm focus:border-gold-400 focus:ring-4 focus:ring-gold-200/50 focus:outline-none"
              placeholder="Bijv. afspraken of uitgangspunten"
            />
          </label>
          <label className="mt-4 block">
            <span className="mb-1.5 flex items-center justify-between text-[0.8rem] font-medium text-ink-soft">
              Aannames en niet inbegrepen
              {!p.aannames?.trim() && (
                <button type="button" className="text-[0.74rem] font-medium text-gold-700 underline-offset-2 hover:underline" onClick={() => projectStore.werkBij(p.id, (x) => ({ ...x, aannames: STANDAARD_AANNAMES }))}>
                  Standaardtekst invullen
                </button>
              )}
            </span>
            <textarea
              rows={5}
              maxLength={2000}
              value={p.aannames ?? ''}
              onChange={(e) => projectStore.werkBij(p.id, (x) => ({ ...x, aannames: e.target.value }))}
              className="w-full resize-y rounded-xl border border-sand-300 bg-white/80 px-3.5 py-2.5 text-sm focus:border-gold-400 focus:ring-4 focus:ring-gold-200/50 focus:outline-none"
              placeholder="Eén punt per regel. Leeg laten = blok niet op de offerte."
            />
          </label>
          <p className="mt-2 text-[0.74rem] text-ink-muted">
            Geldigheid ({bedrijf.geldigheidDagen} dagen) en betaaltermijn stel je in bij{' '}
            <a href="#/instellingen" className="font-medium text-gold-700 underline-offset-2 hover:underline">
              Instellingen
            </a>
            .
          </p>
          <div className="mt-4 grid gap-2">
            <Button
              variant="ghost"
              icon={<Copy className="h-4 w-4" />}
              onClick={async () => toast((await kopieer(inkoopTekst(p, berekening.inkoop))) === 'gekopieerd' ? 'Materiaallijst gekopieerd' : 'Kopiëren mislukt')}
            >
              Kopieer materiaallijst
            </Button>
            <ArtikelToevoegenKnop p={p} className="w-full" />
          </div>
        </Card>
        {!data.ow && (
          <Notice
            title="Laat de klant het ontwerp zien"
            action={
              <Button size="sm" variant="secondary" onClick={() => ga(`/project/${p.id}/ontwerp`)}>
                Naar ontwerp
              </Button>
            }
          >
            Maak een plattegrond met 3D-weergave; die komt dan op de offerte en in de klantlink.
          </Notice>
        )}
        <FactuurKaart p={p} data={data} />
      </aside>
    </div>
  )
}

function FactuurKaart({ p, data }: { p: Project; data: OfferteData }) {
  const facturen = useFacturen().filter((f) => f.projectId === p.id)
  const nu = vandaag()
  return (
    <Card className="no-print p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-100 text-gold-700 ring-1 ring-gold-200 ring-inset">
          <ReceiptText className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[0.98rem] font-semibold">Factuur</p>
          <p className="mt-0.5 text-[0.82rem] leading-snug text-ink-muted">
            Zet deze offerte{p.offerte?.akkoord ? '' : ' (ook zonder akkoord)'} om in een factuur met eigen nummer, btw-specificatie en betaalgegevens.
          </p>
        </div>
      </div>
      {facturen.length > 0 && (
        <ul className="mt-3 divide-y divide-sand-200 rounded-xl ring-1 ring-sand-200">
          {facturen.map((f) => (
            <li key={f.id}>
              <a href={`#/factuur/${f.id}`} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm hover:bg-sand-50">
                <span className="tabnum font-semibold">{f.nummer}</span>
                <span className="text-[0.78rem] text-ink-muted">{STATUS_LABEL[effectieveStatus(f, nu)]}</span>
                <span className="tabnum ml-auto">{new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(factuurBtw(f).totaalIncl)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <Button
        variant={facturen.length ? 'secondary' : 'gold'}
        className="mt-4 w-full"
        icon={<ReceiptText className="h-4 w-4" />}
        onClick={() => {
          const f = factuurVanOfferte(data, p.id, [100], meerwerkFactuurRegels(p, uid), p.oplevering?.datum)
          if (!f) return toast('Factuur opslaan mislukt: opslag vol.', 'fout')
          toast(`Factuur ${f.nummer} aangemaakt`)
          ga(`/factuur/${f.id}`)
        }}
      >
        {facturen.length ? 'Nog een factuur maken' : 'Factuur maken'}
      </Button>
    </Card>
  )
}


/** Zachte check: welke bedrijfsgegevens ontbreken er nog op deze offerte? Blokkeert niets. */
function GegevensCheck({ d, voorbeeld, verbergKnop = false }: { d: OfferteData; voorbeeld: boolean; verbergKnop?: boolean }) {
  const punten = offerteGegevensControle(d)
  const verplicht = punten.filter((x) => x.soort === 'verplicht')
  if (voorbeeld || punten.length === 0) return null
  return (
    <Card className="p-4" data-testid="offerte-gegevens">
      <p className="flex items-center gap-2 text-[0.92rem] font-semibold text-ink">
        <CircleAlert className="h-4.5 w-4.5 text-gold-700" /> {verplicht.length ? 'Maak je offerte compleet' : 'Nog een tip'}
      </p>
      <ul className="mt-2 space-y-1.5">
        {punten.map((x) => (
          <li key={x.id} className="flex gap-2 text-[0.82rem] leading-snug text-ink-soft">
            <span aria-hidden className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${x.soort === 'verplicht' ? 'bg-rust' : 'bg-sand-400'}`} />
            {x.tekst}
          </li>
        ))}
      </ul>
      {!verbergKnop && (
        <Button size="sm" variant="secondary" className="mt-3" onClick={() => ga('/instellingen/bedrijf')}>
          Bedrijfsgegevens invullen
        </Button>
      )}
    </Card>
  )
}
