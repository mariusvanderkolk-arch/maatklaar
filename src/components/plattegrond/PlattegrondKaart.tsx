import { useRef, useState } from 'react'
import { Check, ChevronDown, Download, Move, RefreshCw, RotateCcw } from 'lucide-react'
import { Plattegrond } from '../Plattegrond'
import { Button, Switch } from '../ui'
import { toast } from '../Toast'
import { ONDERDEEL_NAAM, leesPosities, maakIndeling, overlappingen, type PlanScope, type Posities } from '../../lib/plattegrondIndeling'
import { downloadDataUrl, planNaarPng } from '../../lib/svgPng'
import { projectStore } from '../../lib/store'
import { heeftPlanBijlage, planOpOfferte } from '../../lib/planOfferte'
import type { PlanPositie, Project } from '../../lib/types'
import { WandAanzichten } from './WandAanzichten'
import { heeftAanzichten } from '../../lib/wandAanzicht'

const naamVan = (sleutel: string, soort?: string) => ONDERDEEL_NAAM[soort ?? sleutel] ?? 'Onderdeel'
const bestand = (p: Project) => `${(p.naam || 'project').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'project'}-plattegrond.png`

/** Plattegrond op het opmeetscherm: indeling verslepen, standaard terugzetten, PNG, op de offerte, wandaanzichten. */
export function PlattegrondKaart({ p, scope }: { p: Project; scope: PlanScope }) {
  const [bewerk, setBewerk] = useState(false)
  const [sel, setSel] = useState<string | null>(null)
  const [aanzichten, setAanzichten] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const a = p.afmetingen
  const type = p.type
  const posities = leesPosities(p.plattegrond?.pos)
  const eigen = Object.keys(posities).length > 0
  const ind = maakIndeling({ afmetingen: a, scope, type, posities })
  const opening = [...ind.deuren, ...ind.ramen].find((o) => o.sleutel === sel)
  const botsing = overlappingen(ind)[0]
  const selNaam = sel ? (opening ? naamVan(sel, opening.soort) : sel === 'douche' ? naamVan('douche') : naamVan(sel)) : null

  const bewaar = (pos: Posities) =>
    projectStore.werkBij(p.id, (x) => {
      // alleen sleutels die nog bestaan (verwijderde deuren/ramen vallen weg)
      const geldig = new Set(a.openingen.map((o) => `o:${o.id}`))
      const schoon = Object.fromEntries(Object.entries(pos).filter(([k]) => !k.startsWith('o:') || geldig.has(k)))
      return { ...x, plattegrond: { ...x.plattegrond, pos: schoon } }
    })
  const zetPositie = (sleutel: string, pos: PlanPositie) => bewaar({ ...posities, [sleutel]: pos })
  const wisselScharnier = () => {
    if (!opening || opening.soort !== 'deur') return
    const huidig = posities[opening.sleutel] ?? {}
    bewaar({ ...posities, [opening.sleutel]: { ...huidig, w: huidig.w ?? opening.wand, p: huidig.p ?? opening.start, s: opening.scharnier === 'eind' ? 'begin' : 'eind' } })
  }
  const terug = () => {
    projectStore.werkBij(p.id, (x) => ({ ...x, plattegrond: { ...x.plattegrond, pos: {} } }))
    setSel(null)
    toast('Standaardindeling teruggezet')
  }
  const png = async () => {
    if (!svgRef.current) return
    try {
      downloadDataUrl(bestand(p), await planNaarPng(svgRef.current, 1800, '#FFFFFF'))
    } catch {
      toast('De plattegrond kon niet als afbeelding worden opgeslagen.')
    }
  }
  const opOfferte = planOpOfferte(p)

  return (
    <div data-testid="plattegrond-kaart">
      <div className="flex items-start justify-between gap-3 border-b border-sand-200 px-5 py-4">
        <div className="min-w-0">
          <p className="text-[0.98rem] font-semibold">Plattegrond</p>
          <p className="text-[0.82rem] text-ink-muted">
            {bewerk ? 'Sleep deuren, ramen en sanitair naar de echte plek. Ze klikken vast op de wand en per 5 cm.' : eigen ? 'Met jouw eigen indeling' : 'Indeling indicatief, sleep naar de echte plek'}
          </p>
        </div>
        <Button size="sm" variant={bewerk ? 'dark' : 'secondary'} icon={bewerk ? <Check className="h-4 w-4" /> : <Move className="h-4 w-4" />} onClick={() => { setBewerk(!bewerk); setSel(null) }} aria-pressed={bewerk}>
          {bewerk ? 'Klaar' : 'Indeling aanpassen'}
        </Button>
      </div>
      <div className={`px-4 py-4 ${bewerk ? 'bg-gold-100/50' : 'bg-sand-50/70'}`}>
        <Plattegrond
          type={type}
          afmetingen={a}
          scope={scope}
          vloertegel={(scope as { vloertegels?: boolean }).vloertegels ? p.vloertegel : undefined}
          bg="#FAF7F1"
          className="mx-auto w-full max-w-[320px]"
          posities={posities}
          bewerkbaar={bewerk}
          onPositie={zetPositie}
          geselecteerd={sel}
          onSelecteer={setSel}
          svgRef={svgRef}
        />
        {bewerk && (
          <div className="mt-3 flex flex-wrap items-center gap-2" role="toolbar" aria-label="Indeling aanpassen">
            {botsing && (
              <p className="w-full rounded-lg bg-rust/10 px-2.5 py-1.5 text-[0.8rem] font-medium text-rust" role="status">
                Let op: {naamVan(botsing[0]).toLowerCase()} en {naamVan(botsing[1]).toLowerCase()} overlappen elkaar.
              </p>
            )}
            <p className="mr-auto min-w-0 text-[0.82rem] text-ink-soft" aria-live="polite">
              {selNaam ? <><span className="font-semibold text-ink">{selNaam}</span> geselecteerd · pijltjestoetsen: 5 cm</> : 'Tik een onderdeel aan of sleep het.'}
            </p>
            {opening?.soort === 'deur' && (
              <Button size="sm" variant="secondary" icon={<RefreshCw className="h-4 w-4" />} onClick={wisselScharnier}>Scharnier wisselen</Button>
            )}
            <Button size="sm" variant="ghost" icon={<RotateCcw className="h-4 w-4" />} onClick={terug} disabled={!eigen}>Standaardindeling</Button>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand-200 px-5 py-3">
        {heeftPlanBijlage(p) ? (
          <label className="flex items-center gap-2.5 text-[0.85rem] text-ink-soft">
            <Switch checked={opOfferte} label="Plattegrond op de offerte" onChange={(v) => projectStore.werkBij(p.id, (x) => ({ ...x, plattegrond: { ...x.plattegrond, uitOfferte: !v } }))} />
            Op de offerte
          </label>
        ) : <span />}
        <Button size="sm" variant="ghost" icon={<Download className="h-4 w-4" />} onClick={png}>PNG</Button>
      </div>
      {heeftAanzichten(type) && (
        <div className="border-t border-sand-200">
          <button type="button" onClick={() => setAanzichten(!aanzichten)} aria-expanded={aanzichten}
            className="flex w-full items-center justify-between px-5 py-3 text-left text-[0.9rem] font-semibold text-ink hover:bg-sand-50">
            Wandaanzichten
            <span className="flex items-center gap-1.5 text-[0.78rem] font-medium text-ink-muted">
              {type === 'keuken' ? 'spatwand en kasten' : 'tegelhoogte per wand'}
              <ChevronDown className={`h-4 w-4 transition ${aanzichten ? 'rotate-180' : ''}`} />
            </span>
          </button>
          {aanzichten && (
            <div className="bg-paper px-4 pb-4">
              <WandAanzichten afmetingen={a} scope={scope} type={type} posities={posities} wandtegel={p.wandtegel} className="!grid-cols-1" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
