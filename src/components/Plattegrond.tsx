import { useId, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode, type Ref } from 'react'
import { type SchilderWand, type WandZijde, kleurTekst } from '../lib/schilderplan'
import type { Afmetingen, PlanPositie, ProjectType, TileSpec } from '../lib/types'
import { getal } from '../lib/format'
import {
  AANRECHT_DIEPTE, ONDERDEEL_NAAM, PLANK, RASTER, labelPlek, maakIndeling, opRaster, planGeometrie, sleepNaarPositie, wandLengte,
  type PlanOpening, type PlanScope, type Posities, type Wand, type WandItem,
} from '../lib/plattegrondIndeling'

const INK = '#12263A'
const GEEL = '#FFC41F'
const GEEL_ZACHT = '#FFF3CC'
const GEEL_DIEP = '#8A5B00'
const LIJN = '#3E566E'
const VOEG = '#E4DCCB'
const KAST = '#F1ECE0'
const GLAS = '#CFE4EE'
const FONT = 'Inter Variable, Inter, system-ui, sans-serif'

const TYPE_NAAM: Partial<Record<ProjectType, string>> = { badkamer: 'BADKAMER', toilet: 'TOILET', keuken: 'KEUKEN', vloer: 'VLOER', aanbouw: 'AANBOUW', stucwerk: 'RUIMTE' }
interface Props {
  afmetingen: Afmetingen
  scope: PlanScope
  vloertegel?: TileSpec
  type?: ProjectType
  className?: string
  bg?: string
  schilderWanden?: SchilderWand[]
  geselecteerdeWand?: WandZijde
  onWand?: (zijde: WandZijde) => void
  /** eigen posities (versleept) */
  posities?: Posities
  /** sleepmodus: onderdelen verslepen, op wand en raster */
  bewerkbaar?: boolean
  onPositie?: (sleutel: string, pos: PlanPositie) => void
  geselecteerd?: string | null
  onSelecteer?: (sleutel: string | null) => void
  /** schaal voor afdrukken (1:n); zet breedte/hoogte in mm */
  afdrukSchaal?: number
  /** deur draait naar buiten open (homepage-illustratie); extra ruimte onder de tekening */
  deurNaarBuiten?: boolean
  svgRef?: Ref<SVGSVGElement>
}

/** Schematische plattegrond (bovenaanzicht) die meeschaalt met de ingevoerde maten. Zonder eigen posities zijn deuren, ramen en sanitair indicatief geplaatst. */
export function Plattegrond({
  afmetingen, scope, vloertegel, type = 'badkamer', className = '', bg = '#FFFFFF',
  schilderWanden, geselecteerdeWand, onWand,
  posities, bewerkbaar, onPositie, geselecteerd, onSelecteer, afdrukSchaal, deurNaarBuiten, svgRef,
}: Props) {
  const uid = useId().replace(/:/g, '')
  const arc = `arcering-${uid}`
  const gevel = `gevel-${uid}`
  const maskId = `muur-${uid}`
  const clipId = `vloer-${uid}`
  const eigenRef = useRef<SVGSVGElement | null>(null)
  const [sleep, setSleep] = useState<{ sleutel: string; soort: 'opening' | 'item' | 'douche'; dx: number; dy: number; maat: { breedte: number; diepte?: number }; pos?: PlanPositie; bewogen: boolean } | null>(null)

  const schilder = !!schilderWanden
  const effPos: Posities | undefined = sleep?.pos ? { ...(posities ?? {}), [sleep.sleutel]: sleep.pos } : posities
  const ind = maakIndeling({ afmetingen, scope, type, posities: schilder ? undefined : effPos })
  const { L, B } = ind
  const aanb = ind.aanbouw
  const g = planGeometrie(ind, schilder)
  const { S, t, x0, y0, W, H, vbW, ov, band } = g
  const vbH = g.vbH + (deurNaarBuiten ? 0.95 * S : 0)
  const px = (m: number) => m * S

  const planken = type === 'vloer' && !!scope.legvloer
  const tegelbaar = type === 'badkamer' || type === 'toilet' || type === 'keuken' || type === 'vloer'
  const toonRaster = tegelbaar && !planken && !schilder
  const tx = vloertegel ? (vloertegel.lengte / 100) * S : 0.6 * S
  const ty = vloertegel ? (vloertegel.breedte / 100) * S : 0.6 * S

  const label = labelPlek(ind, 66 / S, 36 / S)
  const naam = planken ? 'KLIKVLOER' : TYPE_NAAM[type]
  const poly = `M${ind.omtrekPunten.map(([x, y]) => `${(x0 + px(x)).toFixed(2)} ${(y0 + px(y)).toFixed(2)}`).join('L')}Z`

  const rasterPad = () => {
    const d: string[] = []
    if (tx > 7 && (g.kx1 - g.kx0) / tx < 90) for (let x = x0 + tx * Math.ceil((g.kx0 - x0) / tx + 0.01); x < g.kx1 - 1; x += tx) d.push(`M${x.toFixed(1)} ${g.ky0}V${g.ky1}`)
    if (ty > 7 && (g.ky1 - g.ky0) / ty < 90) for (let y = y0 + ty * Math.ceil((g.ky0 - y0) / ty + 0.01); y < g.ky1 - 1; y += ty) d.push(`M${g.kx0} ${y.toFixed(1)}H${g.kx1}`)
    return d.join('')
  }

  const plankRijen: ReactNode[] = []
  const plankNaden: string[] = []
  if (planken) {
    const pb = PLANK.breedte * S
    const pl = PLANK.lengte * S
    let rij = 0
    for (let y = g.ky0; y < g.ky1 - 0.5; y += pb, rij++) {
      const h = Math.min(pb, g.ky1 - y)
      plankRijen.push(<rect key={rij} x={g.kx0} y={y} width={g.kx1 - g.kx0} height={h} fill={rij % 2 ? '#F9F4E8' : '#FBF8F0'} />)
      plankNaden.push(`M${g.kx0} ${y}H${g.kx1}`)
      for (let x = g.kx0 + (rij % 2 ? pl / 2 : pl * 0.85); x < g.kx1 - 2; x += pl) plankNaden.push(`M${x.toFixed(1)} ${y}V${y + h}`)
    }
  }

  // — openingen in de wand (met inspringing bij een L-vorm)
  const wandLijn = (wand: Wand, insp: number) =>
    wand === 'boven' ? y0 + px(insp) : wand === 'onder' ? y0 + H - px(insp) : wand === 'links' ? x0 + px(insp) : x0 + W - px(insp)
  const wandRect = (wand: Wand, start: number, breedte: number, insp = 0) => {
    const s = px(start)
    const b = px(breedte)
    const l = wandLijn(wand, insp)
    switch (wand) {
      case 'boven': return { x: x0 + s, y: l - t, w: b, h: t }
      case 'onder': return { x: x0 + s, y: l, w: b, h: t }
      case 'links': return { x: l - t, y: y0 + s, w: t, h: b }
      case 'rechts': return { x: l, y: y0 + s, w: t, h: b }
    }
  }
  const raam = (o: PlanOpening) => {
    const r = wandRect(o.wand, o.start, o.breedte, o.inspring)
    const hor = o.wand === 'boven' || o.wand === 'onder'
    return (
      <g key={o.sleutel}>
        <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={GLAS} />
        {hor ? (
          <path d={`M${r.x} ${r.y + 0.5}h${r.w}M${r.x} ${r.y + r.h / 2}h${r.w}M${r.x} ${r.y + r.h - 0.5}h${r.w}`} stroke={INK} strokeWidth="0.95" />
        ) : (
          <path d={`M${r.x + 0.5} ${r.y}v${r.h}M${r.x + r.w / 2} ${r.y}v${r.h}M${r.x + r.w - 0.5} ${r.y}v${r.h}`} stroke={INK} strokeWidth="0.95" />
        )}
        <path d={hor ? `M${r.x} ${r.y}v${r.h}M${r.x + r.w} ${r.y}v${r.h}` : `M${r.x} ${r.y}h${r.w}M${r.x} ${r.y + r.h}h${r.w}`} stroke={INK} strokeWidth="1.6" />
      </g>
    )
  }
  const deurAssen = (o: PlanOpening) => {
    const binnen = o.wand === 'onder' ? [0, -1] : o.wand === 'boven' ? [0, 1] : o.wand === 'links' ? [1, 0] : [-1, 0]
    const n = deurNaarBuiten ? binnen.map((v) => -v) : binnen
    const langs = o.wand === 'onder' || o.wand === 'boven' ? [1, 0] : [0, 1]
    const u = o.scharnier === 'begin' ? langs : langs.map((v) => -v)
    const s = px(o.scharnier === 'begin' ? o.start : o.start + o.breedte)
    const l = wandLijn(o.wand, o.inspring)
    const hx = o.wand === 'links' || o.wand === 'rechts' ? l : x0 + s
    const hy = o.wand === 'boven' || o.wand === 'onder' ? l : y0 + s
    return { n, u, hx, hy }
  }
  const deurGat = (o: PlanOpening) => {
    const r = wandRect(o.wand, o.start, o.breedte, o.inspring)
    const hor = o.wand === 'boven' || o.wand === 'onder'
    return (
      <g key={`g${o.sleutel}`}>
        <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="#FFFFFF" />
        <path d={hor ? `M${r.x} ${r.y}v${r.h}M${r.x + r.w} ${r.y}v${r.h}` : `M${r.x} ${r.y}h${r.w}M${r.x} ${r.y + r.h}h${r.w}`} stroke={INK} strokeWidth="1.6" />
      </g>
    )
  }
  const deurZwaaiSvg = (o: PlanOpening) => {
    const { n, u, hx, hy } = deurAssen(o)
    const r = px(o.breedte)
    const tipX = hx + n[0] * r
    const tipY = hy + n[1] * r
    const eX = hx + u[0] * r
    const eY = hy + u[1] * r
    const sweep = n[0] * u[1] - n[1] * u[0] > 0 ? 1 : 0
    return (
      <g key={`z${o.sleutel}`}>
        <path d={`M${hx} ${hy}L${tipX} ${tipY}A${r} ${r} 0 0 ${sweep} ${eX} ${eY}Z`} fill={INK} fillOpacity="0.045" />
        <path d={`M${tipX} ${tipY}A${r} ${r} 0 0 ${sweep} ${eX} ${eY}`} fill="none" stroke={LIJN} strokeWidth="1" strokeDasharray="3.5 3" />
        <line x1={hx} y1={hy} x2={tipX} y2={tipY} stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r="1.9" fill={INK} />
      </g>
    )
  }

  // — vaste onderdelen tegen de wand (lokale assen: x = diepte vanaf de wand, y = langs de wand)
  const wandTransform = (it: WandItem) => {
    const m = px(it.mid)
    const l = wandLijn(it.wand, it.inspring)
    switch (it.wand) {
      case 'links': return `translate(${l} ${y0 + m})`
      case 'rechts': return `translate(${l} ${y0 + m}) rotate(180)`
      case 'boven': return `translate(${x0 + m} ${l}) rotate(90)`
      case 'onder': return `translate(${x0 + m} ${l}) rotate(-90)`
    }
  }
  const symbool = (it: WandItem) => {
    const d = px(it.diepte)
    const b = px(it.breedte)
    const stroke = { stroke: LIJN, strokeWidth: 1.2 }
    switch (it.soort) {
      case 'toilet': {
        const tank = px(0.17)
        const kom = d - tank
        return (
          <>
            <rect x={0.6} y={-b * 0.47} width={tank} height={b * 0.94} rx="2.5" fill={KAST} {...stroke} />
            <circle cx={tank * 0.5} cy={0} r={Math.max(1.6, S * 0.012)} fill={LIJN} />
            <ellipse cx={tank + kom / 2} cy={0} rx={kom / 2 - 0.6} ry={b * 0.47} fill="#FFFFFF" {...stroke} />
            <ellipse cx={tank + kom / 2 + 1} cy={0} rx={kom / 2 - px(0.07)} ry={b * 0.47 - px(0.05)} fill="#F2F7FA" stroke={LIJN} strokeWidth="0.8" />
          </>
        )
      }
      case 'wastafel':
        return (
          <>
            <rect x={0.6} y={-b / 2} width={d} height={b} rx="3" fill={KAST} {...stroke} />
            <ellipse cx={d * 0.58} cy={0} rx={Math.min(px(0.2), b * 0.3)} ry={Math.min(px(0.14), d * 0.3)} fill="#FFFFFF" {...stroke} strokeWidth="1" />
            <circle cx={d * 0.58} cy={0} r="1.4" fill={LIJN} />
            <rect x={d * 0.14} y="-2.2" width="5" height="4.4" rx="2" fill="#FFFFFF" stroke={LIJN} strokeWidth="0.9" />
          </>
        )
      case 'fontein':
        return (
          <>
            <rect x={0.6} y={-b / 2} width={d} height={b} rx="3" fill={KAST} {...stroke} />
            <ellipse cx={d * 0.58} cy={0} rx={Math.max(3, d * 0.3)} ry={Math.max(3, b * 0.28)} fill="#FFFFFF" stroke={LIJN} strokeWidth="0.9" />
            <circle cx={d * 0.2} cy={0} r="1.5" fill={LIJN} />
          </>
        )
      case 'bad': {
        const ri = px(0.06)
        return (
          <>
            <rect x={0.6} y={-b / 2} width={d} height={b} rx={px(0.1)} fill="#FFFFFF" {...stroke} />
            <rect x={ri} y={-b / 2 + ri} width={d - ri * 2} height={b - ri * 2} rx={px(0.16)} fill="#EEF5F8" stroke={LIJN} strokeWidth="0.8" />
            <circle cx={d * 0.5} cy={b / 2 - px(0.17)} r="2.6" fill="#FFFFFF" stroke={LIJN} strokeWidth="0.9" />
            <circle cx={d * 0.5 - 4} cy={-b / 2 + px(0.1)} r="1.5" fill={LIJN} />
            <circle cx={d * 0.5 + 4} cy={-b / 2 + px(0.1)} r="1.5" fill={LIJN} />
          </>
        )
      }
      case 'radiator': {
        const dd = Math.max(5, d)
        const lam: string[] = []
        for (let y = -b / 2 + 4; y < b / 2 - 2; y += 4.5) lam.push(`M1.5 ${y.toFixed(1)}h${(dd - 3).toFixed(1)}`)
        return (
          <>
            <rect x={0.6} y={-b / 2} width={dd} height={b} rx="1.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.1" />
            <path d={lam.join('')} stroke={LIJN} strokeWidth="0.8" />
          </>
        )
      }
      case 'voorzetwand':
        return <rect x={0} y={-b / 2} width={d} height={b} fill={`url(#${gevel})`} stroke={INK} strokeWidth="1" />
    }
  }

  // — keuken
  const ar = ind.aanrecht
  const diep = px(AANRECHT_DIEPTE)
  const aanrechtPad = () => {
    if (!ar) return ''
    const bov = px(ar.boven)
    return ar.rechts > 0
      ? `M${x0} ${y0}H${x0 + bov}V${y0 + diep}H${x0 + W - diep}V${y0 + diep + px(ar.rechts)}H${x0 + W}V${y0}Z`
      : `M${x0} ${y0}H${x0 + bov}V${y0 + diep}H${x0}Z`
  }
  const kastNaden = () => {
    if (!ar) return ''
    const d: string[] = []
    for (let m = 0.6; m < ar.boven - 0.05; m += 0.6) d.push(`M${x0 + px(m)} ${y0}V${y0 + diep}`)
    if (ar.rechts > 0) for (let m = 0.6; m < ar.rechts - 0.05; m += 0.6) d.push(`M${x0 + W - diep} ${y0 + diep + px(m)}H${x0 + W}`)
    return d.join('')
  }

  const dc = ind.douche
  const toonDoucheLabel = !!dc && px(dc.w) > 56 && px(dc.h) > 52
  const maatlabel = (w: number) => `${getal(w)} m`
  const dimY = g.ky0 - t - band - 22
  const dimX = g.kx0 - t - ov - 22
  const schaalM = Math.max(L, B) < 1.4 ? 0.5 : 1
  const toonSchaal = px(schaalM) <= W && W >= 60
  const schaalY = g.ky1 + t + ov + 17
  const rasterHint = planken ? 'planken ca. 1,2 × 0,2 m' : toonRaster && vloertegel ? `tegel ${getal(vloertegel.lengte, 1)} × ${getal(vloertegel.breedte, 1)} cm` : ''

  // — slepen
  const naarMeter = (e: RPointerEvent | PointerEvent) => {
    const svg = eigenRef.current
    const m = svg?.getScreenCTM()
    if (!svg || !m) return null
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return { x: (p.x - x0) / S, y: (p.y - y0) / S }
  }
  const middenVan = (sleutel: string): { x: number; y: number } | null => {
    if (sleutel === 'douche' && dc) return { x: dc.x + dc.w / 2, y: dc.y + dc.h / 2 }
    const o = [...ind.deuren, ...ind.ramen].find((x) => x.sleutel === sleutel)
    if (o) {
      const m = o.start + o.breedte / 2
      return o.wand === 'boven' ? { x: m, y: o.inspring } : o.wand === 'onder' ? { x: m, y: B - o.inspring } : o.wand === 'links' ? { x: o.inspring, y: m } : { x: L - o.inspring, y: m }
    }
    const it = ind.items.find((x) => x.sleutel === sleutel)
    return it ? { x: it.rect.x + it.rect.w / 2, y: it.rect.y + it.rect.h / 2 } : null
  }
  const begin = (e: RPointerEvent, sleutel: string, soort: 'opening' | 'item' | 'douche', maat: { breedte: number; diepte?: number }) => {
    if (!bewerkbaar) return
    e.stopPropagation()
    e.preventDefault()
    const p = naarMeter(e)
    const c = middenVan(sleutel)
    if (!p || !c) return
    eigenRef.current?.setPointerCapture?.(e.pointerId)
    onSelecteer?.(sleutel)
    setSleep({ sleutel, soort, dx: p.x - c.x, dy: p.y - c.y, maat, bewogen: false })
  }
  const beweeg = (e: RPointerEvent) => {
    if (!sleep) return
    const p = naarMeter(e)
    if (!p) return
    const pos = sleepNaarPositie(sleep.soort, { x: p.x - sleep.dx, y: p.y - sleep.dy }, sleep.maat, L, B, { geenBoven: type === 'aanbouw' && sleep.soort === 'opening', huidig: posities?.[sleep.sleutel] })
    setSleep({ ...sleep, pos, bewogen: true })
  }
  const eind = () => {
    if (sleep?.pos && sleep.bewogen) onPositie?.(sleep.sleutel, sleep.pos)
    setSleep(null)
  }
  /** pijltjestoetsen: 5 cm langs de wand (of x/y voor de douche) */
  const toets = (e: KeyboardEvent, sleutel: string, soort: 'opening' | 'item' | 'douche') => {
    const stap = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!stap) return
    e.preventDefault()
    if (soort === 'douche' && dc) { onPositie?.('douche', { x: opRaster(Math.min(Math.max(0, dc.x + stap[0] * RASTER), L - dc.w)), y: opRaster(Math.min(Math.max(0, dc.y + stap[1] * RASTER), B - dc.h)) }); return }
    const o = [...ind.deuren, ...ind.ramen].find((x) => x.sleutel === sleutel)
    const it = ind.items.find((x) => x.sleutel === sleutel)
    const wand = o?.wand ?? it?.wand
    if (!wand) return
    const d = wand === 'boven' || wand === 'onder' ? stap[0] : stap[1]
    if (!d) return
    const len = wandLengte(wand, L, B)
    if (o) onPositie?.(sleutel, { w: wand, p: opRaster(Math.min(Math.max(0.02, o.start + d * RASTER), len - o.breedte - 0.02)), ...(posities?.[sleutel]?.s ? { s: posities[sleutel].s } : {}) })
    else if (it) onPositie?.(sleutel, { w: wand, p: opRaster(Math.min(Math.max(it.breedte / 2, it.mid + d * RASTER), len - it.breedte / 2)) })
  }
  const sleepbaar = (sleutel: string, soort: 'opening' | 'item' | 'douche', maat: { breedte: number; diepte?: number }, naamTekst: string) =>
    bewerkbaar ? {
      role: 'button' as const,
      tabIndex: 0,
      'aria-label': `${naamTekst} verslepen (pijltjestoetsen: 5 cm)`,
      'aria-pressed': geselecteerd === sleutel,
      onPointerDown: (e: RPointerEvent) => begin(e, sleutel, soort, maat),
      onKeyDown: (e: KeyboardEvent) => toets(e, sleutel, soort),
      onFocus: () => onSelecteer?.(sleutel),
      style: { cursor: sleep?.sleutel === sleutel ? 'grabbing' : 'grab', outline: 'none' },
      'data-sleep': sleutel,
    } : {}
  const markering = (r: { x: number; y: number; w: number; h: number }, sleutel: string) =>
    bewerkbaar ? (
      <rect x={r.x - 3} y={r.y - 3} width={r.w + 6} height={r.h + 6} rx="4" fill={geselecteerd === sleutel ? GEEL : 'transparent'} fillOpacity={geselecteerd === sleutel ? 0.18 : 0}
        stroke={geselecteerd === sleutel ? '#E5A800' : '#C98A00'} strokeWidth={geselecteerd === sleutel ? 2.4 : 1.2} strokeDasharray={geselecteerd === sleutel ? undefined : '4 3'} data-ui />
    ) : null

  // — schilderwanden (rechthoek)
  const letters: Record<WandZijde, string> = { boven: 'A', rechts: 'B', onder: 'C', links: 'D', plafond: '' }
  const schilderLaag = schilderWanden && schilderWanden.filter((w) => w.zijde !== 'plafond').map((wand) => {
    const kant = wand.zijde as Wand
    const gekozen = geselecteerdeWand === kant
    const r = kant === 'boven' ? { x: x0 - t, y: y0 - t, w: W + 2 * t, h: t } : kant === 'onder' ? { x: x0 - t, y: y0 + H, w: W + 2 * t, h: t } : kant === 'links' ? { x: x0 - t, y: y0, w: t, h: H } : { x: x0 + W, y: y0, w: t, h: H }
    return (
      <g key={`wb${kant}`}>
        {gekozen && <rect x={r.x - 2.5} y={r.y - 2.5} width={r.w + 5} height={r.h + 5} rx="2" fill="none" stroke={GEEL} strokeWidth="4" />}
        <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={wand.schilderen ? wand.kleur.hex : `url(#${arc})`} stroke={INK} strokeWidth="1.3" />
      </g>
    )
  })
  const schilderPillen = schilderWanden && schilderWanden.map((wand) => {
    const kant = wand.zijde
    const gekozen = geselecteerdeWand === kant
    const kleur = wand.schilderen ? (wand.kleur.code || wand.kleur.naam || 'kleur kiezen') : 'niet schilderen'
    const tekst = kant === 'plafond' ? `Plafond · ${kleur}` : `${letters[kant]} · ${kleur}`
    const kort = tekst.length > 30 ? `${tekst.slice(0, 29)}…` : tekst
    const pw = kort.length * 5.7 + 16
    const cx = kant === 'links' ? x0 + 17 : kant === 'rechts' ? x0 + W - 17 : x0 + W / 2
    const cy = kant === 'boven' ? y0 + 17 : kant === 'onder' ? y0 + H - 17 : y0 + H / 2
    const draai = kant === 'links' || kant === 'rechts'
    return (
      <g key={`sp${kant}`} role={onWand ? 'button' : undefined} tabIndex={onWand ? 0 : undefined} aria-label={`${kant}: ${kleurTekst(wand.kleur)}`}
        onClick={() => onWand?.(kant)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onWand?.(kant) } }} style={{ cursor: onWand ? 'pointer' : undefined }}>
        {kant === 'plafond' && <rect x={x0 + W * 0.22} y={y0 + H * 0.3} width={W * 0.56} height={H * 0.4} rx="4" fill={wand.schilderen ? wand.kleur.hex : '#EEEBE4'} stroke={gekozen ? INK : '#9AA7B3'} strokeWidth={gekozen ? 2.4 : 1.2} strokeDasharray={gekozen ? undefined : '5 4'} />}
        <g transform={`translate(${cx} ${cy}) ${draai ? 'rotate(-90)' : ''}`}>
          <rect x={-pw / 2} y="-9" width={pw} height="18" rx="9" fill={gekozen ? GEEL : '#FFFFFF'} stroke={INK} strokeWidth={gekozen ? 1.6 : 1} fillOpacity="0.96" />
          <text x="0" y="3.8" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK} fontFamily={FONT}>{kort}</text>
        </g>
        <rect x={kant === 'links' ? x0 - t - 6 : kant === 'rechts' ? x0 + W - 28 : x0} y={kant === 'boven' ? y0 - t - 6 : kant === 'onder' ? y0 + H - 28 : y0} width={draai ? 34 + t : W} height={draai ? H : 34 + t} fill="transparent" />
      </g>
    )
  })

  // — vorm-maten (L-vorm en nis)
  const vormMaten = () => {
    const v = ind.vorm
    if (!v || schilder) return null
    const r = v.rect
    const pil = (cx: number, cy: number, tekst: string, vert = false) => {
      const pw = tekst.length * 5.9 + 14
      return (
        <g transform={`translate(${cx} ${cy}) ${vert ? 'rotate(-90)' : ''}`} key={`${cx}-${cy}-${tekst}`}>
          <rect x={-pw / 2} y="-8.5" width={pw} height="17" rx="8.5" fill="#FFFFFF" stroke="#C98A00" strokeWidth="1" />
          <text y="3.6" textAnchor="middle" fontSize="10" fontWeight="700" fill={GEEL_DIEP} fontFamily={FONT}>{tekst}</text>
        </g>
      )
    }
    if (v.soort === 'L') {
      const boven = v.hoek?.[1] === 'b'
      const rechts = v.hoek?.[0] === 'r'
      const hy = y0 + px(boven ? r.h : r.y) + (boven ? 16 : -16)
      const vx = x0 + px(rechts ? r.x : r.w) + (rechts ? -16 : 16)
      return <g>{pil(x0 + px(r.x + r.w / 2), hy, maatlabel(r.w))}{pil(vx, y0 + px(r.y + r.h / 2), maatlabel(r.h), true)}</g>
    }
    const hor = v.wand === 'boven' || v.wand === 'onder'
    return pil(x0 + px(r.x + r.w / 2), y0 + px(r.y + r.h / 2), hor ? `nis ${getal(r.w)} × ${getal(r.h)} m` : `nis ${getal(r.h)} × ${getal(r.w)} m`, !hor && px(r.w) < 90)
  }

  const zetRef = (el: SVGSVGElement | null) => {
    eigenRef.current = el
    if (typeof svgRef === 'function') svgRef(el)
    else if (svgRef) (svgRef as { current: SVGSVGElement | null }).current = el
  }
  const mmB = afdrukSchaal ? ((vbW / S) * 1000) / afdrukSchaal : undefined
  const mmH = afdrukSchaal ? ((vbH / S) * 1000) / afdrukSchaal : undefined

  return (
    <svg
      ref={zetRef}
      viewBox={`0 0 ${vbW} ${vbH}`}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      {...(mmB && mmH ? { width: `${mmB.toFixed(1)}mm`, height: `${mmH.toFixed(1)}mm` } : {})}
      role={onWand || bewerkbaar ? 'group' : 'img'}
      aria-label={`Plattegrond ${getal(L)} bij ${getal(B)} meter${ind.vorm ? (ind.vorm.soort === 'L' ? ', L-vorm' : ', met nis') : ''}`}
      style={bewerkbaar ? { touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' } : undefined}
      onPointerMove={bewerkbaar ? beweeg : undefined}
      onPointerUp={bewerkbaar ? eind : undefined}
      onPointerCancel={bewerkbaar ? eind : undefined}
      onPointerDown={bewerkbaar ? () => onSelecteer?.(null) : undefined}
    >
      <defs>
        <pattern id={arc} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke={schilder ? '#8A98A6' : '#E5A800'} strokeOpacity={schilder ? 0.7 : 0.5} strokeWidth="1.3" />
        </pattern>
        <pattern id={gevel} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="7" height="7" fill="#EEF1F4" />
          <line x1="0" y1="0" x2="0" y2="7" stroke={INK} strokeOpacity=".35" strokeWidth="1.1" />
        </pattern>
        <clipPath id={clipId}><path d={poly} /></clipPath>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={vbW} height={vbH}>
          <rect x="0" y="0" width={vbW} height={vbH} fill="#FFFFFF" />
          <path d={poly} fill="#000000" />
        </mask>
      </defs>

      {/* vloer */}
      <path d={poly} fill={tegelbaar && !schilder ? '#FFFFFF' : '#FCFAF5'} />
      <g clipPath={`url(#${clipId})`}>
        {planken && plankRijen}
        {planken && <path d={plankNaden.join('')} stroke="#DCCFB4" strokeWidth="0.9" fill="none" />}
        {toonRaster && <path d={rasterPad()} stroke={VOEG} strokeWidth="0.9" fill="none" />}
        {bewerkbaar && (
          <g data-ui>
            {Array.from({ length: Math.floor((g.kx1 - g.kx0) / (S * 0.5)) + 1 }, (_, i) => Array.from({ length: Math.floor((g.ky1 - g.ky0) / (S * 0.5)) + 1 }, (_, j) => (
              <circle key={`${i}-${j}`} cx={g.kx0 + i * S * 0.5} cy={g.ky0 + j * S * 0.5} r="1.3" fill={INK} fillOpacity=".28" />
            )))}
          </g>
        )}
        {type === 'vloer' && scope.plinten && !schilder && <path d={poly} fill="none" stroke="#C98A00" strokeWidth="4.8" />}
      </g>

      {/* keuken */}
      {ar && (
        <g>
          <path d={aanrechtPad()} fill={KAST} stroke={LIJN} strokeWidth="1.2" strokeLinejoin="round" />
          <path d={kastNaden()} stroke={LIJN} strokeOpacity=".45" strokeWidth="0.8" />
          {scope.spatwand && (
            <path d={`M${x0 + 1} ${y0 + 2.6}H${x0 + px(ar.boven) - 1}${ar.rechts > 0 ? `M${x0 + W - 2.6} ${y0 + 1}V${y0 + diep + px(ar.rechts)}` : ''}`} stroke={GEEL} strokeWidth="5" strokeLinecap="butt" fill="none" />
          )}
          {ar.koelkast && (
            <g transform={`translate(${x0 + px(ar.koelkast.x)} ${y0 + px(ar.koelkast.y)})`}>
              <rect width={px(ar.koelkast.w)} height={px(ar.koelkast.h)} fill="#E6EBF0" stroke={INK} strokeWidth="1.2" />
              <path d={`M0 0L${px(ar.koelkast.w)} ${px(ar.koelkast.h)}M${px(ar.koelkast.w)} 0L0 ${px(ar.koelkast.h)}`} stroke={LIJN} strokeWidth="0.7" strokeOpacity=".6" />
              <text x={px(ar.koelkast.w) / 2} y={px(ar.koelkast.h) / 2 + 3.5} textAnchor="middle" fontSize="9" fontWeight="800" fill={INK} stroke="#E6EBF0" strokeWidth="3" paintOrder="stroke" fontFamily={FONT}>KK</text>
            </g>
          )}
          {ar.vaatwasser && (
            <g transform={`translate(${x0 + px(ar.vaatwasser.x)} ${y0 + px(ar.vaatwasser.y)})`}>
              <rect width={px(ar.vaatwasser.w)} height={px(ar.vaatwasser.h)} fill="none" stroke={LIJN} strokeWidth="1" strokeDasharray="3 2.5" />
              <text x={px(ar.vaatwasser.w) / 2} y={px(ar.vaatwasser.h) - 5} textAnchor="middle" fontSize="8.5" fontWeight="800" fill={LIJN} fontFamily={FONT}>VW</text>
            </g>
          )}
          {ar.spoelbak && (
            <g transform={`translate(${x0 + px(ar.spoelbak.x)} ${y0 + px(ar.spoelbak.y)})`}>
              <rect width={px(ar.spoelbak.w)} height={px(ar.spoelbak.h)} rx="3" fill="#FFFFFF" stroke={LIJN} strokeWidth="1.1" />
              <rect x="3" y="3" width={px(ar.spoelbak.w) * 0.52} height={px(ar.spoelbak.h) - 6} rx="3" fill="#EEF5F8" stroke={LIJN} strokeWidth="0.8" />
              <path d={`M${px(ar.spoelbak.w) * 0.62} 5V${px(ar.spoelbak.h) - 5}M${px(ar.spoelbak.w) * 0.7} 5V${px(ar.spoelbak.h) - 5}M${px(ar.spoelbak.w) * 0.78} 5V${px(ar.spoelbak.h) - 5}`} stroke={LIJN} strokeOpacity=".5" strokeWidth="0.8" />
              <circle cx={px(ar.spoelbak.w) * 0.26} cy={px(ar.spoelbak.h) / 2} r="1.6" fill={LIJN} />
            </g>
          )}
          {ar.kookplaat && (
            <g transform={`translate(${x0 + px(ar.kookplaat.x)} ${y0 + px(ar.kookplaat.y)})`}>
              <rect width={px(ar.kookplaat.w)} height={px(ar.kookplaat.h)} rx="3" fill="#2A3744" stroke={INK} strokeWidth="1" />
              {[[0.27, 0.3], [0.73, 0.3], [0.27, 0.72], [0.73, 0.72]].map(([a, b], i) => (
                <circle key={i} cx={px(ar.kookplaat!.w) * a} cy={px(ar.kookplaat!.h) * b} r={Math.min(px(ar.kookplaat!.w), px(ar.kookplaat!.h)) * 0.17} fill="none" stroke="#9FB0C0" strokeWidth="1" />
              ))}
            </g>
          )}
        </g>
      )}

      {/* douche */}
      {dc && (
        <g {...sleepbaar('douche', 'douche', { breedte: dc.w, diepte: dc.h }, 'Inloopdouche')}>
          <rect x={x0 + px(dc.x)} y={y0 + px(dc.y)} width={px(dc.w)} height={px(dc.h)} fill={GEEL_ZACHT} />
          <rect x={x0 + px(dc.x)} y={y0 + px(dc.y)} width={px(dc.w)} height={px(dc.h)} fill={`url(#${arc})`} />
          <rect x={x0 + px(dc.x)} y={y0 + px(dc.y)} width={px(dc.w)} height={px(dc.h)} fill="none" stroke="#C98A00" strokeWidth="1" strokeDasharray="4 3" />
          {(() => {
            // glaswand aan de kant die het verst van een wand ligt (open aan de ingangskant)
            const onder = dc.y + dc.h < B - 0.05
            const xa = x0 + px(dc.x)
            const ya = y0 + px(dc.y)
            const d = onder
              ? (dc.x + dc.w > L - 0.05 ? `M${xa + px(dc.w) * 0.2} ${ya + px(dc.h)}H${xa + px(dc.w)}` : `M${xa} ${ya + px(dc.h)}H${xa + px(dc.w) * 0.8}`)
              : (dc.x > 0.05 ? `M${xa} ${ya + px(dc.h) * 0.2}V${ya + px(dc.h)}` : `M${xa + px(dc.w)} ${ya + px(dc.h) * 0.2}V${ya + px(dc.h)}`)
            return <><path d={d} stroke="#7DB6CF" strokeWidth="4.2" strokeLinecap="round" /><path d={d} stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity=".85" /></>
          })()}
          <g transform={`translate(${x0 + px(dc.x) + px(dc.w) / 2} ${y0 + px(dc.y) + px(dc.h) * (toonDoucheLabel ? 0.72 : 0.6)})`}>
            <circle r="5.2" fill="#FFFFFF" stroke={LIJN} strokeWidth="1" />
            <path d="M-3.2 0H3.2M0 -3.2V3.2" stroke={LIJN} strokeWidth="0.8" />
          </g>
          <g transform={`translate(${x0 + px(dc.x + dc.w) - 13} ${y0 + px(dc.y) + 13})`}>
            <circle r="6.5" fill="#FFFFFF" stroke={LIJN} strokeWidth="1.1" />
            <circle r="2.4" fill={LIJN} />
          </g>
          {toonDoucheLabel && (
            <text x={x0 + px(dc.x) + px(dc.w) / 2} y={y0 + px(dc.y) + px(dc.h) * 0.4} textAnchor="middle" fontSize="9.5" fontWeight="700" letterSpacing="1.3" fill={GEEL_DIEP} fontFamily={FONT}>DOUCHE</text>
          )}
          {markering({ x: x0 + px(dc.x), y: y0 + px(dc.y), w: px(dc.w), h: px(dc.h) }, 'douche')}
        </g>
      )}

      {ind.items.map((it) => {
        const sleepSleutel = it.soort === 'voorzetwand' ? null : it.sleutel
        const r = { x: x0 + px(it.rect.x), y: y0 + px(it.rect.y), w: px(it.rect.w), h: px(it.rect.h) }
        return (
          <g key={it.sleutel} data-onderdeel={it.soort} {...(sleepSleutel ? sleepbaar(it.sleutel, 'item', { breedte: it.breedte, diepte: it.diepte }, ONDERDEEL_NAAM[it.soort] ?? it.soort) : {})}>
            {bewerkbaar && sleepSleutel && <rect x={r.x - 8} y={r.y - 8} width={r.w + 16} height={r.h + 16} fill="transparent" />}
            <g transform={wandTransform(it)}>{symbool(it)}</g>
            {sleepSleutel && markering(r, it.sleutel)}
          </g>
        )
      })}

      {aanb && aanb.overstek > 0 && (
        <path d={`M${x0 - t - ov} ${y0 - t}V${y0 + H + t + ov}H${x0 + W + t + ov}V${y0 - t}`} fill="none" stroke="#C98A00" strokeWidth="1.3" strokeDasharray="6 4" />
      )}
      {aanb && (
        <g>
          <rect x={x0 - t - 14} y={y0 - t - band} width={W + 2 * t + 28} height={band} fill={`url(#${gevel})`} stroke={INK} strokeWidth="1.2" />
          <text x={x0 + W / 2} y={y0 - t - band / 2 + 3.6} textAnchor="middle" fontSize="9.5" fontWeight="700" letterSpacing="1.4" fill={INK} stroke="#EEF1F4" strokeWidth="4" paintOrder="stroke" fontFamily={FONT}>BESTAANDE WONING</text>
        </g>
      )}

      {/* muren: buitenlijn van de vloer met muurdikte naar buiten */}
      {schilder ? schilderLaag : <path d={poly} fill="none" stroke={INK} strokeWidth={2 * t} strokeLinejoin="miter" strokeMiterlimit="4" mask={`url(#${maskId})`} />}
      {ind.nis && (
        <g>
          <rect x={x0 + px(ind.nis.x)} y={y0 + px(ind.douche ? ind.douche.y : 0) - t + 1.5} width={px(ind.nis.w)} height={t - 1.5} fill={GEEL_ZACHT} stroke="#C98A00" strokeWidth="1" />
        </g>
      )}

      {aanb && aanb.doorbraak > 0 && (() => {
        const bx = x0 + px((L - aanb.doorbraak) / 2)
        const bw = px(aanb.doorbraak)
        return (
          <g>
            <rect x={bx} y={y0 - t - band} width={bw} height={t + band} fill={GEEL_ZACHT} />
            <rect x={bx} y={y0 - t - band} width={bw} height={t + band} fill="none" stroke="#C98A00" strokeWidth="1.4" strokeDasharray="4 3" />
            <rect x={bx} y={y0 - t + 1} width={bw} height={t - 1} fill="#FFFFFF" />
            <line x1={bx} y1={y0 - t} x2={bx} y2={y0} stroke={INK} strokeWidth="1.6" />
            <line x1={bx + bw} y1={y0 - t} x2={bx + bw} y2={y0} stroke={INK} strokeWidth="1.6" />
          </g>
        )
      })()}

      {ind.deuren.map(deurGat)}
      {ind.ramen.map(raam)}
      {type === 'vloer' && scope.plinten && !schilder && ind.deuren.map((o) => {
        const r = wandRect(o.wand, o.start, o.breedte, o.inspring)
        const hor = o.wand === 'boven' || o.wand === 'onder'
        const binnen = o.wand === 'boven' ? { x: r.x, y: r.y + t, w: r.w, h: 3.2 } : o.wand === 'onder' ? { x: r.x, y: r.y - 3.2, w: r.w, h: 3.2 } : o.wand === 'links' ? { x: r.x + t, y: r.y, w: 3.2, h: r.h } : { x: r.x - 3.2, y: r.y, w: 3.2, h: r.h }
        return <rect key={`pg${o.sleutel}`} x={binnen.x + (hor ? 0.6 : 0)} y={binnen.y + (hor ? 0 : 0.6)} width={binnen.w - (hor ? 1.2 : 0)} height={binnen.h - (hor ? 0 : 1.2)} fill="#FFFFFF" />
      })}
      {ind.deuren.map(deurZwaaiSvg)}
      {bewerkbaar && [...ind.deuren, ...ind.ramen].map((o) => {
        const r = wandRect(o.wand, o.start, o.breedte, o.inspring)
        const hor = o.wand === 'boven' || o.wand === 'onder'
        const hit = hor ? { x: r.x, y: r.y - 14, w: r.w, h: r.h + 28 } : { x: r.x - 14, y: r.y, w: r.w + 28, h: r.h }
        return (
          <g key={`s${o.sleutel}`} {...sleepbaar(o.sleutel, 'opening', { breedte: o.breedte }, ONDERDEEL_NAAM[o.soort])}>
            <rect x={hit.x} y={hit.y} width={hit.w} height={hit.h} fill="transparent" />
            {markering(r, o.sleutel)}
          </g>
        )
      })}

      {schilderPillen}
      {vormMaten()}

      {!schilder && naam && (
        <g transform={`translate(${x0 + px(label.x)} ${y0 + px(label.y)})`} fontFamily={FONT} textAnchor="middle" stroke="#FFFFFF" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round" pointerEvents="none">
          <text y="-3" fontSize="9" fontWeight="700" letterSpacing="1.6" fill="#5B6E80">{naam}</text>
          <text y="14" fontSize="15" fontWeight="800" fill={INK}>{getal(ind.oppervlak, 1)} m²</text>
        </g>
      )}
      {aanb && aanb.doorbraak > 0 && (
        <g transform={`translate(${x0 + W / 2} ${y0 + 14})`} fontFamily={FONT} textAnchor="middle">
          <rect x="-47" y="-9" width="94" height="18" rx="9" fill="#FFFFFF" stroke="#C98A00" strokeWidth="1" />
          <text y="3.8" fontSize="10" fontWeight="700" fill={GEEL_DIEP}>doorbraak {maatlabel(aanb.doorbraak)}</text>
        </g>
      )}
      {ar && (
        <g transform={`translate(${x0 + px(ar.boven) / 2} ${y0 + diep + 12})`} fontFamily={FONT} textAnchor="middle" stroke="#FFFFFF" strokeWidth="4" paintOrder="stroke" pointerEvents="none">
          <text fontSize="10" fontWeight="700" fill={GEEL_DIEP}>aanrecht {maatlabel(ar.totaal)}{scope.spatwand ? ' · spatwand' : ''}</text>
        </g>
      )}

      {/* maatlijnen */}
      <g stroke={INK} strokeOpacity=".4" strokeWidth="0.8" pointerEvents="none">
        <line x1={x0} y1={g.ky0 - t - band - 2} x2={x0} y2={dimY - 6} />
        <line x1={x0 + W} y1={g.ky0 - t - band - 2} x2={x0 + W} y2={dimY - 6} />
        <line x1={g.kx0 - t - ov - 2} y1={y0} x2={dimX - 6} y2={y0} />
        <line x1={g.kx0 - t - ov - 2} y1={y0 + H} x2={dimX - 6} y2={y0 + H} />
      </g>
      <Liniaal lengteM={L} cx={x0 + W / 2} cy={dimY} tekst={maatlabel(L)} S={S} bg={bg} />
      <Liniaal lengteM={B} cx={dimX} cy={y0 + H / 2} vert tekst={maatlabel(B)} S={S} bg={bg} />

      <g fontFamily={FONT} pointerEvents="none">
        {toonSchaal && (
          <g transform={`translate(${g.kx0} ${schaalY})`}>
            {[0, 1].map((i) => <rect key={i} x={(px(schaalM) / 2) * i} y="-3" width={px(schaalM) / 2} height="6" fill={i ? INK : GEEL} stroke={INK} strokeWidth="0.9" />)}
            <text x={px(schaalM) + 6} y="3.8" fontSize="10.5" fontWeight="700" fill="#5B6E80">{schaalM === 1 ? '1 m' : '50 cm'}</text>
          </g>
        )}
        {aanb && aanb.overstek > 0 && (
          <text x={x0 + W} y={y0 + H + t + ov + 14} textAnchor="end" fontSize="10.5" fontWeight="600" fill={GEEL_DIEP}>dakoverstek {maatlabel(aanb.overstek)}</text>
        )}
        {rasterHint && W >= 200 && !(aanb && aanb.overstek > 0) && (
          <text x={g.kx1} y={schaalY + 3.8} textAnchor="end" fontSize="10.5" fontWeight="600" fill="#5B6E80">{rasterHint}</text>
        )}
      </g>
    </svg>
  )
}

/** Duimstok-maatlijn: gele balk met navy streepjes (elke 10 cm, 50 cm en meter) en label in het midden. */
function Liniaal({ lengteM, cx, cy, vert, tekst, S, bg }: { lengteM: number; cx: number; cy: number; vert?: boolean; tekst: string; S: number; bg: string }) {
  const len = lengteM * S
  const ticks: string[] = []
  const stap = S * 0.1 >= 4.5 ? 0.1 : S * 0.5 >= 4.5 ? 0.5 : 1
  for (let m = 0; m <= lengteM + 1e-6; m += stap) {
    const x = m * S
    const hele = Math.abs(m - Math.round(m)) < 1e-6
    const half = Math.abs(m * 2 - Math.round(m * 2)) < 1e-6
    const h = hele ? 6 : half ? 4.2 : 2.4
    ticks.push(`M${x.toFixed(1)} 3V${(3 - h).toFixed(1)}`)
  }
  const pw = tekst.length * 6.6 + 14
  return (
    <g transform={`translate(${cx} ${cy}) ${vert ? 'rotate(-90)' : ''}`} pointerEvents="none">
      <rect x={-len / 2} y={-3} width={len} height={6} rx="1" fill={GEEL} stroke={INK} strokeWidth="0.9" />
      <path d={ticks.join('')} transform={`translate(${-len / 2} 0)`} stroke={INK} strokeWidth="0.8" fill="none" />
      <rect x={-pw / 2} y={-9.5} width={pw} height={19} rx="9.5" fill={bg} stroke={INK} strokeWidth="1" />
      <text x="0" y="4.2" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={INK} fontFamily={FONT}>{tekst}</text>
    </g>
  )
}
