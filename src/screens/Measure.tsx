import { AfwerkingForm } from '../components/AfwerkingForm'
import { isAfwerking } from '../lib/afwerking'
import { track } from '../lib/analytics'
import { InsprekenKnop } from '../components/Inspreken'
import { pasInspraakToe } from '../lib/inspraak'
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { AppWindow, Camera, ChevronDown, ScanLine, CookingPot, DoorOpen, Layers, LayoutGrid, Plus, Ruler, Settings2, ShowerHead, Sparkles, Trash2, Undo2, ArrowRight } from 'lucide-react'
import { Fotos } from '../components/Fotos'

const AiAnalyse = lazy(() => import('../components/AiAnalyse'))
const ArMeten = lazy(() => import('../components/ArMeten'))
import { Plattegrond } from '../components/Plattegrond'
import { toast } from '../components/Toast'
import { Button, Card, CardHeader, NumberField } from '../components/ui'
import { LEGVLOER_PAK, uid } from '../lib/defaults'
import { effectieveScope } from '../lib/calc'
import { ACHTERWANDEN, GLAS_KLEUREN, aantalStopcontacten, achterwandBeeld, achterwandInfo, APPARATEN, WERKBLADEN, keukenVan, werkbladBeeld, werkbladInfo, werkbladPrijs, type KeukenSpec } from '../lib/keuken'
import { kleurVan } from '../lib/ontwerp/model'
import { euro, getal } from '../lib/format'
import { ga } from '../lib/router'
import { heeftEigenMaten, indicatieTotaal, metVoorbeeldMaten, VOORBEELD_MATEN, zijnVoorbeeldMaten } from '../lib/voorbeeldMaten'
import { aanbouwMaten } from '../lib/aanbouw'
import { projectStore } from '../lib/store'
import { useBerekening } from '../lib/useCalc'
import type { Afmetingen, LegvloerSpec, Opening, Project, TileSpec } from '../lib/types'

const WAND_PRESETS: (TileSpec & { label: string })[] = [
  { label: '20 × 20', lengte: 20, breedte: 20, m2PerDoos: 1.0, dikte: 8, voeg: 2 },
  { label: '30 × 60', lengte: 60, breedte: 30, m2PerDoos: 1.44, dikte: 9, voeg: 2 },
  { label: '7,5 × 30', lengte: 30, breedte: 7.5, m2PerDoos: 0.5, dikte: 8, voeg: 2 },
  { label: '60 × 120', lengte: 120, breedte: 60, m2PerDoos: 1.44, dikte: 9, voeg: 2 },
]
const VLOER_PRESETS: (TileSpec & { label: string })[] = [
  { label: '30 × 30', lengte: 30, breedte: 30, m2PerDoos: 1.08, dikte: 9, voeg: 3 },
  { label: '30 × 60', lengte: 60, breedte: 30, m2PerDoos: 1.44, dikte: 9, voeg: 3 },
  { label: '60 × 60', lengte: 60, breedte: 60, m2PerDoos: 1.44, dikte: 10, voeg: 3 },
  { label: '60 × 120', lengte: 120, breedte: 60, m2PerDoos: 1.44, dikte: 10, voeg: 3 },
]

function Chip({ actief, children, onClick }: { actief?: boolean; children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={!!actief}
      onClick={onClick}
      className={`tabnum h-11 rounded-full px-3.5 sm:h-8 sm:px-3 text-[0.8rem] font-medium ring-1 ring-inset transition ${
        actief ? 'bg-ink text-sand-50 ring-ink' : 'bg-white/70 text-ink-soft ring-sand-300 hover:ring-gold-400'
      }`}
    >
      {children}
    </button>
  )
}

/** Eén `maat_ingevuld` per sessie (zie FUNNEL_EVENTS); detail is een vast woord (zie VASTE_DETAILS). */
const trackMaat = (detail: string) => track('maat_ingevuld', { detail })

export function Measure({ p }: { p: Project }) {
  const berekening = useBerekening(p)
  const o = berekening.oppervlakken
  const a = p.afmetingen
  const upd = (f: (x: Project) => Project) => projectStore.werkBij(p.id, f)
  useEffect(() => track('opmeten_gestart'), [])
  const setA = (patch: Partial<Afmetingen>) => {
    const k = Object.keys(patch)[0]
    trackMaat(k === 'openingen' ? 'opening' : ['lengte', 'breedte', 'hoogte', 'tegelhoogte', 'spatwand'].includes(k) ? k : 'overig')
    upd((x) => ({ ...x, afmetingen: { ...x.afmetingen, ...patch } }))
  }
  const setOpening = (id: string, patch: Partial<Opening>) =>
    setA({ openingen: a.openingen.map((op) => (op.id === id ? { ...op, ...patch } : op)) })
  const nieuweOpening = (type: Opening['type']) =>
    setA({
      openingen: [
        ...a.openingen,
        type === 'deur'
          ? { id: uid(), type, breedte: 0.83, hoogte: 2.11, vanafVloer: 0 }
          : { id: uid(), type, breedte: 0.6, hoogte: 0.6, vanafVloer: 1.4 },
      ],
    })
  const setTegel = (k: 'wandtegel' | 'vloertegel', patch: Partial<TileSpec>) => {
    trackMaat('overig')
    upd((x) => ({ ...x, [k]: { ...x[k], ...patch } }))
  }
  const tegelhoogteVol = Math.abs(a.tegelhoogte - a.hoogte) < 0.005
  const type = p.type
  const s = effectieveScope(p)
  const setLegvloer = (patch: Partial<LegvloerSpec>) => upd((x) => ({ ...x, legvloer: { ...x.legvloer, ...patch } }))
  /** Vloertype voor vloer/woonkamer: laminaat, PVC of tegelvloer */
  const vloerKeuze = s.vloertegels && !s.legvloer ? 'tegel' : p.legvloer.soort
  const kiesVloer = (k: 'laminaat' | 'pvc' | 'tegel') =>
    upd((x) => ({
      ...x,
      scope: { ...x.scope, legvloer: k !== 'tegel', vloertegels: k === 'tegel', ondervloer: k === 'tegel' ? false : x.scope.ondervloer || !x.scope.legvloer },
      legvloer: k === 'tegel' ? x.legvloer : { soort: k, m2PerPak: x.legvloer.soort === k ? x.legvloer.m2PerPak : LEGVLOER_PAK[k] },
    }))
  const toonTegelhoogte = s.wandtegels && (type === 'badkamer' || type === 'toilet')
  const [ar, setAr] = useState<'dicht' | 'open' | null>(null)
  const [terug, setTerug] = useState<Pick<Project, 'afmetingen' | 'wandtegel' | 'vloertegel'> | null>(null)
  const [bevestig, setBevestig] = useState(false)
  const [fotoOpen, setFotoOpen] = useState(() => p.fotos.length > 0 || !!p.aiAnalyse)

  if (isAfwerking(p)) return <AfwerkingForm p={p} />

  const maatKnoppen = (
    <>
      <InsprekenKnop type={type} onToepassen={(r) => (trackMaat('overig'), upd((x) => pasInspraakToe(x, r)), toast('Overgenomen uit je inspraak'))} />
      <Button size="sm" variant="secondary" icon={<ScanLine className="h-4 w-4" />} onClick={() => setAr('open')} title="Meten met de camera via WebXR (beta)">
        AR <span className="text-[0.75rem] font-semibold tracking-wide text-gold-700 uppercase">beta</span>
      </Button>
    </>
  )

  const voorbeeld = VOORBEELD_MATEN[p.type]
  const vulVoorbeeldIn = () => {
    setTerug({ afmetingen: p.afmetingen, wandtegel: p.wandtegel, vloertegel: p.vloertegel })
    setBevestig(false)
    trackMaat('overig')
    upd((x) => metVoorbeeldMaten(x))
    toast('Voorbeeldmaten ingevuld')
  }
  const zetTerug = () => {
    if (!terug) return
    upd((x) => ({ ...x, ...terug }))
    setTerug(null)
    toast('Je vorige maten staan weer terug')
  }
  const isVoorbeeld = zijnVoorbeeldMaten(p)

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="space-y-5">
        {voorbeeld && (
          <Card>
            <div className="p-4 sm:p-5" data-testid="voorbeeldmaten-kaart">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[0.98rem] font-semibold text-ink">{isVoorbeeld ? `Voorbeeldmaten: ${voorbeeld.naam.toLowerCase()}` : 'Nog geen maten bij de hand?'}</p>
                  <p className="mt-0.5 text-[0.84rem] leading-snug text-ink-muted">
                    {isVoorbeeld
                      ? 'Pas de maten hieronder aan naar jouw klus. De plattegrond en de prijs rekenen direct mee.'
                      : `Vul de maten van een ${voorbeeld.naam.toLowerCase()} in en zie meteen de plattegrond en een prijs.`}
                  </p>
                </div>
                {isVoorbeeld ? (
                  terug && (
                    <Button variant="secondary" icon={<Undo2 className="h-4 w-4" />} onClick={zetTerug}>
                      Ongedaan maken
                    </Button>
                  )
                ) : bevestig ? (
                  <div className="flex flex-wrap gap-2">
                    <Button icon={<Sparkles className="h-4 w-4" />} onClick={vulVoorbeeldIn}>
                      Ja, overschrijf mijn maten
                    </Button>
                    <Button variant="ghost" onClick={() => setBevestig(false)}>
                      Annuleren
                    </Button>
                  </div>
                ) : (
                  <Button icon={<Sparkles className="h-4 w-4" />} onClick={() => (heeftEigenMaten(p) ? setBevestig(true) : vulVoorbeeldIn())}>
                    Voorbeeldmaten invullen
                  </Button>
                )}
              </div>
              {bevestig && <p className="mt-2 text-[0.8rem] text-ink-muted">Je hebt al eigen maten ingevuld; die worden dan vervangen (je kunt het daarna ongedaan maken).</p>}
              <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-sand-200 pt-3" data-testid="prijsindicatie">
                <div className="min-w-0">
                  <p className="text-[0.74rem] font-semibold tracking-wider text-ink-muted uppercase">Prijsindicatie nu</p>
                  <p className="tabnum text-[1.35rem] leading-tight font-semibold text-ink">{euro(indicatieTotaal(p, berekening))}</p>
                  <p className="text-[0.74rem] leading-snug text-ink-muted">
                    incl. btw · {berekening.inkoop.prijsStatus.eigen === 0 ? 'met voorbeeldprijzen' : 'met (deels) je eigen prijzen'}
                  </p>
                </div>
                <Button variant="secondary" size="sm" icon={<ArrowRight className="h-4 w-4" />} onClick={() => ga(`/project/${p.id}/berekening`)} className="shrink-0">
                  Berekening
                </Button>
              </div>
            </div>
          </Card>
        )}
        <Card>
          <CardHeader
            icon={<Ruler className="h-5 w-5" />}
            title="Afmetingen ruimte"
            sub={type === 'vloer' ? 'Binnenmaten van de vloer in meters, van wand tot wand.' : 'Binnenmaten in meters, gemeten van wand tot wand.'}
          />
          {/* knoppen onder de titel, zodat de titel op mobiel niet wordt platgedrukt */}
          <div className="flex flex-wrap gap-2 px-5 pt-4 sm:px-6">{maatKnoppen}</div>
          {ar && (
            <Suspense fallback={null}>
              <ArMeten
                open={ar === 'open'}
                onClose={() => setAr('dicht')}
                onGebruik={(veld, v) => {
                  if (veld === 'hoogte') setA({ hoogte: v, tegelhoogte: tegelhoogteVol ? v : Math.min(a.tegelhoogte, v) })
                  else setA({ [veld]: v })
                  setAr('dicht')
                  toast(`${veld[0].toUpperCase() + veld.slice(1)} ingevuld: ${getal(v)} m`)
                }}
              />
            </Suspense>
          )}
          <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 sm:p-6">
            <NumberField label="Lengte" unit="m" value={a.lengte} onChange={(v) => setA({ lengte: v })} />
            <NumberField label="Breedte" unit="m" value={a.breedte} onChange={(v) => setA({ breedte: v })} />
            <NumberField label="Hoogte" unit="m" value={a.hoogte} onChange={(v) => setA({ hoogte: v, tegelhoogte: tegelhoogteVol ? v : Math.min(a.tegelhoogte, v) })} />
            {toonTegelhoogte && <div className="col-span-2 sm:col-span-3">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <NumberField label="Tegelhoogte wand" tip="Tot welke hoogte de wanden worden betegeld. Boven de tegels valt de wand onder stucwerk (als je dat aanvinkt)." unit="m" value={a.tegelhoogte} onChange={(v) => setA({ tegelhoogte: v })} />
                <div className="col-span-1 flex flex-wrap items-end gap-2 pb-2 sm:col-span-2">
                  <Chip actief={tegelhoogteVol} onClick={() => setA({ tegelhoogte: a.hoogte })}>
                    Tot plafond
                  </Chip>
                  <Chip actief={Math.abs(a.tegelhoogte - 2.1) < 0.005} onClick={() => setA({ tegelhoogte: Math.min(2.1, a.hoogte) })}>
                    2,10 m
                  </Chip>
                  <Chip actief={Math.abs(a.tegelhoogte - 1.2) < 0.005} onClick={() => setA({ tegelhoogte: 1.2 })}>
                    Halfhoog
                  </Chip>
                </div>
              </div>
            </div>}
          </div>
        </Card>

        {type === 'aanbouw' && (() => {
          const m = aanbouwMaten(a)
          const ab = a.aanbouw ?? { doorbraak: 0, overstek: 0 }
          return (
            <Card>
              <CardHeader icon={<Ruler className="h-5 w-5" />} title="Aanbouw" sub="Binnenmaten. De lengte staat tegen de bestaande gevel (bovenwand in de plattegrond)." />
              <div className="grid grid-cols-2 gap-4 p-5 sm:p-6">
                <NumberField label="Doorbraak bestaande gevel" unit="m" value={ab.doorbraak} onChange={(v) => setA({ aanbouw: { ...ab, doorbraak: Math.min(v, a.lengte) } })} hint="Breedte van de opening naar het huis." />
                <NumberField label="Dakoverstek" unit="m" value={ab.overstek} onChange={(v) => setA({ aanbouw: { ...ab, overstek: Math.min(v, 1) } })} hint="Aan de drie vrije zijden; 0 = geen." />
                <p className="col-span-2 rounded-xl bg-sand-50 px-3.5 py-3 text-[0.8rem] leading-snug text-ink-soft ring-1 ring-sand-200">
                  Vloer {getal(m.vloer)} m² · nieuwe gevels {getal(m.gevelLengte)} m¹ · gevel netto {getal(m.gevelNetto)} m² · dak {getal(m.dak)} m². Alleen hoeveelheden: geen constructieberekening.
                  Fundering, ligger en dak altijd volgens constructeur en tekening.
                </p>
              </div>
            </Card>
          )
        })()}

        {/* Maten eerst (mobiel niet ver scrollen); foto's en AI-analyse eronder, inklapbaar. */}
        <details open={fotoOpen} onToggle={(e) => setFotoOpen(e.currentTarget.open)} className="group rounded-2xl" data-testid="fotos-ai-sectie">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl border border-sand-300/70 bg-paper px-5 py-3 text-[0.95rem] font-semibold shadow-card [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-gold-600" aria-hidden="true" />
              Foto's &amp; AI-analyse
              {p.fotos.length > 0 && <span className="text-[0.8rem] font-medium text-ink-muted">({p.fotos.length})</span>}
            </span>
            <span className="flex items-center gap-1 text-[0.8rem] font-medium text-ink-muted">
              <span className="group-open:hidden">Tonen</span>
              <span className="hidden group-open:inline">Verbergen</span>
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
            </span>
          </summary>
          <div className="mt-3 space-y-5">
            <Fotos p={p} />
            <Suspense fallback={<div className="card h-40 animate-pulse" aria-hidden="true" />}>
              <AiAnalyse p={p} />
            </Suspense>
          </div>
        </details>

        {type === 'keuken' && s.spatwand && (
          <Card>
            <CardHeader icon={<CookingPot className="h-5 w-5" />} title="Achterwand achter het aanrecht" sub="Het stuk wand tussen werkblad en bovenkasten (standaard 60 cm) of afzuigkap." />
            <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 sm:p-6">
              <NumberField label="Lengte werkblad" unit="m" value={a.spatwand.lengte} onChange={(v) => setA({ spatwand: { ...a.spatwand, lengte: v } })} hint="Inclusief een eventuele hoek." />
              <NumberField label="Hoogte achterwand" unit="m" value={a.spatwand.hoogte} onChange={(v) => setA({ spatwand: { ...a.spatwand, hoogte: v } })} />
              <div className="col-span-2 flex flex-wrap items-end gap-2 pb-2 sm:col-span-1">
                {[0.6, 0.65, 0.7].map((h) => (
                  <Chip key={h} actief={Math.abs(a.spatwand.hoogte - h) < 0.005} onClick={() => setA({ spatwand: { ...a.spatwand, hoogte: h } })}>
                    {getal(h * 100, 0)} cm
                  </Chip>
                ))}
              </div>
            </div>
            {(() => {
              const k = keukenVan(p)
              const gekozen = achterwandInfo(k.achterwand)
              const setK = (patch: Partial<KeukenSpec>) => upd((x) => ({ ...x, keuken: { ...keukenVan(x), ...patch } }))
              const m2 = o.wandNetto
              return (
                <div className="border-t border-sand-200 px-5 pt-4 pb-5 sm:px-6">
                  <p className="mb-2 text-sm font-medium text-ink">Soort achterwand</p>
                  <div role="radiogroup" aria-label="Soort achterwand" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {ACHTERWANDEN.map((w) => {
                      const bl = achterwandBeeld({ achterwand: w.id, glasKleur: k.glasKleur })
                      const kl = kleurVan(bl.kleur)
                      const act = gekozen.id === w.id
                      const voeg = w.montage === 'tegel' ? `repeating-linear-gradient(0deg, ${kl.voeg} 0 1px, transparent 1px ${w.id === 'metro' ? 6 : w.id === 'zellige' ? 9 : 18}px), repeating-linear-gradient(90deg, ${kl.voeg} 0 1px, transparent 1px ${w.id === 'metro' ? 12 : w.id === 'zellige' ? 9 : 18}px), ` : ''
                      const glans = bl.glans ? 'linear-gradient(120deg, rgba(255,255,255,.55) 0 18%, transparent 30%), ' : ''
                      const bg = bl.metaal ? 'linear-gradient(135deg,#d9dcdf,#9aa0a6 45%,#e9ecee 55%,#a7adb3)' : `${glans}${voeg}linear-gradient(135deg, ${kl.basis}, ${kl.voeg})`
                      return (
                        <button key={w.id} type="button" role="radio" aria-checked={act} onClick={() => setK({ achterwand: w.id })}
                          className={`flex items-center gap-2.5 rounded-xl p-2 text-left ring-1 transition ${act ? 'bg-ink text-sand-50 ring-ink shadow-md' : 'bg-white/80 text-ink ring-sand-300 hover:ring-gold-400'}`}>
                          <span aria-hidden className="h-9 w-9 shrink-0 rounded-lg shadow-inner ring-1 ring-black/10" style={{ background: bg }} />
                          <span className="min-w-0">
                            <span className="block truncate text-[0.8rem] font-semibold">{w.naam}</span>
                            <span className={`block text-[0.7rem] ${act ? 'text-gold-300' : 'text-ink-soft'}`}>€ {w.prijs}/m² · {w.montage === 'tegel' ? 'tegelen' : w.montage === 'stuc' ? 'in lagen' : 'op maat'}</span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  {gekozen.kleurKeuze && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-ink-soft">Kleur glas</span>
                      {GLAS_KLEUREN.map((g) => <Chip key={g.id} actief={(k.glasKleur ?? 'wit') === g.id} onClick={() => setK({ glasKleur: g.id })}>{g.naam}</Chip>)}
                    </div>
                  )}
                  <p className="mt-2 text-xs text-ink-soft">
                    {gekozen.uitleg} {getal(m2)} m²{gekozen.montage === 'paneel' ? ` · ${aantalStopcontacten(a.spatwand.lengte)} uitsparingen voor stopcontacten${gekozen.uitsparingLeverancier ? ' door de leverancier' : ''}` : ''}.
                  </p>
                </div>
              )
            })()}
          </Card>
        )}

        {type === 'keuken' && (s.keukenDemontage || s.keukenMontage || s.werkblad || s.uitsparingen || s.apparatuur) && (() => {
          const k = keukenVan(p)
          const setK = (patch: Partial<KeukenSpec>) => upd((x) => ({ ...x, keuken: { ...keukenVan(x), ...patch } }))
          return (
            <Card>
              <CardHeader icon={<CookingPot className="h-5 w-5" />} title="Keuken" sub="Strekkende meters kasten, het werkblad en welke apparatuur je inbouwt en aansluit." />
              <div className="space-y-5 p-5 sm:p-6">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <NumberField label="Onderkasten" unit="m" value={k.onderkastM} onChange={(v) => setK({ onderkastM: v })} hint="Strekkende meter, ook de werkbladlengte." />
                  <NumberField label="Bovenkasten" unit="m" value={k.bovenkastM} onChange={(v) => setK({ bovenkastM: v })} hint="0 als er geen bovenkasten komen." />
                  {Math.abs(k.onderkastM - a.spatwand.lengte) > 0.005 && a.spatwand.lengte > 0 && (
                    <div className="col-span-2 flex items-end pb-2 sm:col-span-1">
                      <Chip onClick={() => setK({ onderkastM: a.spatwand.lengte })}>Gelijk aan werkblad ({getal(a.spatwand.lengte)} m)</Chip>
                    </div>
                  )}
                </div>
                {(s.werkblad || s.uitsparingen) && (
                  <div>
                    <p className="mb-2 text-sm font-medium text-ink">Werkblad</p>
                    <div role="radiogroup" aria-label="Soort werkblad" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {WERKBLADEN.map((w) => {
                        const kl = kleurVan(werkbladBeeld({ werkblad: w.id, decor: w.id === k.werkblad ? k.decor : undefined }).kleur)
                        const act = k.werkblad === w.id
                        return (
                          <button key={w.id} type="button" role="radio" aria-checked={act} onClick={() => setK({ werkblad: w.id, dikte: undefined, decor: w.decors?.[0] })}
                            className={`flex items-center gap-2.5 rounded-xl p-2 text-left ring-1 transition ${act ? 'bg-ink text-sand-50 ring-ink shadow-md' : 'bg-white/80 text-ink ring-sand-300 hover:ring-gold-400'}`}>
                            <span aria-hidden className="h-9 w-9 shrink-0 rounded-lg shadow-inner ring-1 ring-black/10" style={{ background: w.id === 'rvs' ? 'linear-gradient(135deg,#d9dcdf,#9aa0a6 45%,#e9ecee 55%,#a7adb3)' : `radial-gradient(circle at 30% 30%, ${kl.accent ?? kl.basis} 0 8%, transparent 9%), linear-gradient(135deg, ${kl.basis}, ${kl.voeg})` }} />
                            <span className="min-w-0">
                              <span className="block truncate text-[0.8rem] font-semibold">{w.naam}</span>
                              <span className={`block text-[0.7rem] ${act ? 'text-gold-300' : 'text-ink-soft'}`}>v.a. € {w.diktes[0].prijs}/m</span>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                    {(() => {
                      const w = werkbladInfo(k.werkblad)
                      const d = werkbladPrijs(k)
                      return (
                        <div className="mt-3 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs text-ink-soft">Dikte</span>
                            {w.diktes.map((x) => <Chip key={x.mm} actief={d.mm === x.mm} onClick={() => setK({ dikte: x.mm })}>{x.mm} mm · €{x.prijs}/m</Chip>)}
                          </div>
                          {w.decors && (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs text-ink-soft">Decor</span>
                              {w.decors.map((x) => <Chip key={x} actief={(k.decor ?? w.decors![0]) === x} onClick={() => setK({ decor: x })}>{x}</Chip>)}
                            </div>
                          )}
                          <p className="text-xs text-ink-soft">{w.uitleg} {w.opMaat ? 'Uitsparingen per stuk door de leverancier.' : 'Uitsparingen zaag je zelf.'}</p>
                        </div>
                      )
                    })()}
                  </div>
                )}
                {s.apparatuur && (
                  <div>
                    <p className="mb-2 text-sm font-medium text-ink">Inbouwapparatuur aansluiten</p>
                    <div className="flex flex-wrap gap-2">
                      {APPARATEN.map((ap) => (
                        <Chip key={ap.id} actief={k.apparaten[ap.id]} onClick={() => setK({ apparaten: { ...k.apparaten, [ap.id]: !k.apparaten[ap.id] } })}>{ap.naam}</Chip>
                      ))}
                    </div>
                    {k.apparaten.afzuigkap && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Chip actief={k.afzuigBuiten} onClick={() => setK({ afzuigBuiten: true })}>Afvoer naar buiten</Chip>
                        <Chip actief={!k.afzuigBuiten} onClick={() => setK({ afzuigBuiten: false })}>Recirculatie</Chip>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Card>
          )
        })()}

        {type === 'vloer' && (
          <Card>
            <CardHeader icon={<Layers className="h-5 w-5" />} title="Nieuwe vloer" sub="Kies het type vloer. Laminaat en PVC worden per pak gerekend, tegels per doos." />
            <div className="p-5 sm:p-6">
              <div role="radiogroup" aria-label="Type vloer" className="grid grid-cols-3 gap-1 rounded-xl bg-sand-100 p-1 ring-1 ring-sand-200">
                {(
                  [
                    ['laminaat', 'Laminaat'],
                    ['pvc', 'PVC'],
                    ['tegel', 'Tegelvloer'],
                  ] as const
                ).map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={vloerKeuze === k && (s.legvloer || s.vloertegels)}
                    onClick={() => kiesVloer(k)}
                    className={`h-10 rounded-lg text-sm font-medium transition ${
                      vloerKeuze === k && (s.legvloer || s.vloertegels) ? 'bg-paper text-ink shadow-sm ring-1 ring-sand-300' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              {s.legvloer && (
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <NumberField label="m² per pak" unit="m²" value={p.legvloer.m2PerPak} onChange={(v) => setLegvloer({ m2PerPak: v })} hint="Staat op de verpakking." />
                </div>
              )}
              {s.legvloer && s.vloertegels && (
                <p className="mt-3 text-[0.8rem] text-rust">Je hebt zowel een klikvloer als een tegelvloer gekozen; beide worden gerekend.</p>
              )}
            </div>
          </Card>
        )}

        <Card>
          <CardHeader
            icon={<DoorOpen className="h-5 w-5" />}
            title={type === 'vloer' || type === 'keuken' ? 'Deuren' : 'Deuren & ramen'}
            sub={
              type === 'vloer'
                ? 'Deurbreedtes gaan af van de plinten.'
                : type === 'keuken'
                  ? 'Deurbreedtes gaan af van de omtrek (plinten/naden).'
                  : type === 'aanbouw'
                    ? 'Kozijnen in de nieuwe gevels: ze gaan af van het gevel-m² en tellen mee bij Kozijnen.'
                  : 'Openingen worden van het wandoppervlak afgetrokken, voor zover ze in de tegelzone vallen.'
            }
          />
          <div className="p-5 sm:p-6">
            {a.openingen.length === 0 && <p className="mb-4 text-sm text-ink-muted">Geen openingen. Voeg een deur of raam toe.</p>}
            <ul className="space-y-3">
              {a.openingen.map((op, i) => (
                <li key={op.id} className="rounded-xl bg-sand-50 p-3.5 ring-1 ring-sand-200 sm:p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                      {op.type === 'deur' ? <DoorOpen className="h-4 w-4 text-gold-600" /> : <AppWindow className="h-4 w-4 text-gold-600" />}
                      {op.type === 'deur' ? 'Deur' : 'Raam'} {a.openingen.filter((x, j) => x.type === op.type && j <= i).length}
                    </p>
                    <button
                      type="button"
                      aria-label="Opening verwijderen"
                      onClick={() => setA({ openingen: a.openingen.filter((x) => x.id !== op.id) })}
                      className="grid h-11 w-11 place-items-center rounded-lg text-ink-muted sm:h-8 sm:w-8 hover:bg-rust/10 hover:text-rust"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <NumberField compact label="Breedte" unit="m" value={op.breedte} onChange={(v) => setOpening(op.id, { breedte: v })} />
                    <NumberField compact label="Hoogte" unit="m" value={op.hoogte} onChange={(v) => setOpening(op.id, { hoogte: v })} />
                    {op.type === 'raam' ? (
                      <NumberField compact label="Vanaf vloer" unit="m" value={op.vanafVloer} onChange={(v) => setOpening(op.id, { vanafVloer: v })} />
                    ) : (
                      <div className="min-w-0">
                        <p className="mb-1.5 truncate text-[0.8rem] font-medium text-ink-soft">{type === 'vloer' || type === 'keuken' ? 'Omtrek' : 'Aftrek'}</p>
                        <p className="tabnum flex h-11 items-center text-sm text-ink-muted">
                          {type === 'vloer' || type === 'keuken' ? `− ${getal(op.breedte)} m` : `${getal(op.breedte * Math.min(op.hoogte, o.tegelhoogte))} m²`}
                        </p>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              <Button variant="secondary" size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => nieuweOpening('deur')}>
                Deur
              </Button>
              {(type === 'badkamer' || type === 'toilet') && (
                <Button variant="secondary" size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => nieuweOpening('raam')}>
                  Raam
                </Button>
              )}
            </div>
          </div>
        </Card>

        {s.inloopdouche && (
          <Card>
            <CardHeader icon={<ShowerHead className="h-5 w-5" />} title="Douchezone" sub="Bepaalt de waterdichting op de wand, de kitvoegen en de lengte van de douchegoot." />
            <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 sm:p-6">
              <NumberField label="Breedte" unit="m" value={a.douche.breedte} onChange={(v) => setA({ douche: { ...a.douche, breedte: v } })} />
              <NumberField label="Diepte" unit="m" value={a.douche.diepte} onChange={(v) => setA({ douche: { ...a.douche, diepte: v } })} />
            </div>
          </Card>
        )}

        {(s.wandtegels || s.vloertegels || s.spatwand) && (
          <Card>
            <CardHeader icon={<LayoutGrid className="h-5 w-5" />} title="Tegels" sub="Formaat en verpakking bepalen het aantal dozen, de lijm en de voeg." />
            <div className="divide-y divide-sand-200">
              {(s.wandtegels || s.spatwand) && (
                <TegelVelden titel={type === 'keuken' ? 'Tegel spatwand' : 'Wandtegel'} tegel={p.wandtegel} presets={WAND_PRESETS} onChange={(t) => setTegel('wandtegel', t)} />
              )}
              {s.vloertegels && (
                <TegelVelden titel="Vloertegel" tegel={p.vloertegel} presets={VLOER_PRESETS} onChange={(t) => setTegel('vloertegel', t)} />
              )}
            </div>
          </Card>
        )}

        <Card>
          <CardHeader icon={<Settings2 className="h-5 w-5" />} title="Uitgangspunten" sub="Pas aan op de klus en je eigen werkwijze." />
          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <NumberField label={type === 'vloer' && s.legvloer ? 'Snijverlies vloer' : 'Snijverlies tegels'} tip="Extra materiaal voor zaagwerk en breuk. Wordt opgeteld bij de berekende m² voordat het aantal dozen of pakken wordt bepaald." unit="%" decimals={1} value={p.snijverlies} onChange={(v) => upd((x) => ({ ...x, snijverlies: Math.min(v, 50) }))} />
              <div className="mt-2.5 flex flex-wrap gap-2">
                {(type === 'vloer' && s.legvloer ? [5, 7, 10] : [5, 10, 15]).map((n) => (
                  <Chip key={n} actief={p.snijverlies === n} onClick={() => upd((x) => ({ ...x, snijverlies: n }))}>
                    {n}%
                  </Chip>
                ))}
              </div>
              <p className="mt-2 text-xs leading-snug text-ink-muted">
                {type === 'vloer' && s.legvloer
                  ? '5–7% bij recht leggen; 10% of meer bij visgraat of veel hoeken.'
                  : '10% is gangbaar; 15% bij diagonaal leggen of veel hoeken.'}
              </p>
            </div>
            {s.egaliseren && (
              <NumberField
                label="Laagdikte egaliseren"
                tip="Bepaalt het aantal zakken egaliseermiddel (ca. 1,6 kg per m² per mm)."
                unit="mm"
                decimals={1}
                value={a.egaliseerDikte}
                onChange={(v) => setA({ egaliseerDikte: v })}
                hint="Gemiddelde laagdikte over de hele vloer."
              />
            )}
          </div>
        </Card>
      </div>

      <aside className="lg:sticky lg:top-24">
        <Card className="overflow-hidden">
          <div className="border-b border-sand-200 px-5 py-4">
            <p className="text-[0.98rem] font-semibold">Plattegrond</p>
            <p className="text-[0.82rem] text-ink-muted">Schematisch, schaalt mee met je maten</p>
          </div>
          <div className="bg-sand-50/70 px-4 py-4">
            <Plattegrond type={type} afmetingen={a} scope={s} vloertegel={s.vloertegels ? p.vloertegel : undefined} bg="#FAF7F1" className="mx-auto w-full max-w-[320px]" />
          </div>
          <dl className="grid grid-cols-2 gap-px border-t border-sand-200 bg-sand-200">
            {(type === 'vloer'
              ? [
                  ['Vloer', `${getal(o.vloer)} m²`],
                  ['Omtrek', `${getal(o.omtrek)} m`],
                  ['Plinten', `${getal(o.plintLengte)} m`],
                  ['Deuren', `− ${getal(o.deurBreedte)} m`],
                ]
              : type === 'keuken'
                ? [
                    ['Vloer', `${getal(o.vloer)} m²`],
                    ['Spatwand', `${getal(o.spatwand)} m²`],
                    ['Omtrek', `${getal(o.omtrek)} m`],
                    ['Werkblad', `${getal(a.spatwand.lengte)} m`],
                  ]
                : [
                    ['Vloer', `${getal(o.vloer)} m²`],
                    ['Wand (netto)', `${getal(o.wandNetto)} m²`],
                    ['Omtrek', `${getal(o.omtrek)} m`],
                    ['Openingen', `− ${getal(o.openingenAftrek)} m²`],
                  ]
            ).map(([k, v]) => (
              <div key={k} className="bg-paper px-5 py-3.5">
                <dt className="text-[0.75rem] font-semibold uppercase tracking-wider text-ink-muted">{k}</dt>
                <dd className="tabnum mt-0.5 text-[1.05rem] font-semibold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </aside>
    </div>
  )
}

function TegelVelden({
  titel,
  tegel,
  presets,
  onChange,
}: {
  titel: string
  tegel: TileSpec
  presets: (TileSpec & { label: string })[]
  onChange: (t: Partial<TileSpec>) => void
}) {
  return (
    <div className="p-5 sm:p-6">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">{titel}</p>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((pr) => (
            <Chip
              key={pr.label}
              actief={pr.lengte === tegel.lengte && pr.breedte === tegel.breedte}
              onClick={() => onChange({ lengte: pr.lengte, breedte: pr.breedte, m2PerDoos: pr.m2PerDoos, dikte: pr.dikte })}
            >
              {pr.label}
            </Chip>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <NumberField compact label="Lengte" unit="cm" decimals={1} value={tegel.lengte} onChange={(v) => onChange({ lengte: v })} />
        <NumberField compact label="Breedte" unit="cm" decimals={1} value={tegel.breedte} onChange={(v) => onChange({ breedte: v })} />
        <NumberField compact label="Per doos" tip="Hoeveel m² tegels er in één doos zitten. Staat op de doos of de productpagina." unit="m²" value={tegel.m2PerDoos} onChange={(v) => onChange({ m2PerDoos: v })} />
        <NumberField compact label="Dikte" tip="Tegeldikte in mm. Samen met formaat en voeg bepaalt dit hoeveel voegmiddel nodig is." unit="mm" decimals={1} value={tegel.dikte} onChange={(v) => onChange({ dikte: v })} />
        <NumberField compact label="Voeg" tip="Voegbreedte in mm. Gangbaar: 2–3 mm bij grote tegels, 3–5 mm bij kleine tegels." unit="mm" decimals={1} value={tegel.voeg} onChange={(v) => onChange({ voeg: v })} />
      </div>
    </div>
  )
}
