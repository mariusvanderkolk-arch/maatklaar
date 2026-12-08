import { useId, type ReactNode } from 'react'
import { type SchilderWand, type WandZijde, kleurTekst } from '../lib/schilderplan'
import type { Afmetingen, ProjectType, TileSpec } from '../lib/types'
import { getal } from '../lib/format'
import { AANRECHT_DIEPTE, PLANK, labelPlek, maakIndeling, type Indeling, type PlanOpening, type PlanScope, type Wand, type WandItem } from '../lib/plattegrondIndeling'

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

/** Schematische plattegrond (bovenaanzicht) die meeschaalt met de ingevoerde maten. Posities van deuren, ramen en sanitair zijn indicatief. */
export function Plattegrond({
  afmetingen,
  scope,
  vloertegel,
  type = 'badkamer',
  className = '',
  bg = '#FFFFFF',
  schilderWanden, geselecteerdeWand, onWand,
}: {
  afmetingen: Afmetingen
  scope: PlanScope
  vloertegel?: TileSpec
  type?: ProjectType
  className?: string
  bg?: string
  schilderWanden?: SchilderWand[]
  geselecteerdeWand?: WandZijde
  onWand?: (zijde: WandZijde) => void
}) {
  const uid = useId().replace(/:/g, '')
  const arc = `arcering-${uid}`
  const gevel = `gevel-${uid}`
  const ind = maakIndeling({ afmetingen, scope, type })
  const { L, B } = ind
  const schilder = !!schilderWanden
  const aanb = ind.aanbouw
  const S = 260 / Math.max(L, B)
  const W = L * S
  const H = B * S
  const t = schilder ? 14 : 8
  const ov = aanb ? aanb.overstek * S : 0
  const band = aanb ? 24 : 0
  const x0 = t + ov + 40
  const y0 = t + band + 40
  const vbW = x0 + W + t + ov + 10
  const vbH = y0 + H + t + ov + 36
  const px = (m: number) => m * S

  const planken = type === 'vloer' && !!scope.legvloer
  const tegelbaar = type === 'badkamer' || type === 'toilet' || type === 'keuken' || type === 'vloer'
  const toonRaster = tegelbaar && !planken && !schilder
  const tx = vloertegel ? (vloertegel.lengte / 100) * S : 0.6 * S
  const ty = vloertegel ? (vloertegel.breedte / 100) * S : 0.6 * S

  const label = labelPlek(ind, 66 / S, 36 / S)
  const naam = planken ? 'KLIKVLOER' : TYPE_NAAM[type]

  const rasterPad = () => {
    const d: string[] = []
    if (tx > 7 && W / tx < 90) for (let x = x0 + tx; x < x0 + W - 1; x += tx) d.push(`M${x.toFixed(1)} ${y0}V${y0 + H}`)
    if (ty > 7 && H / ty < 90) for (let y = y0 + ty; y < y0 + H - 1; y += ty) d.push(`M${x0} ${y.toFixed(1)}H${x0 + W}`)
    return d.join('')
  }

  // klikvloer: planken in halfsteens verband, om en om een tint
  const plankRijen: ReactNode[] = []
  const plankNaden: string[] = []
  if (planken) {
    const pb = PLANK.breedte * S
    const pl = PLANK.lengte * S
    let rij = 0
    for (let y = y0; y < y0 + H - 0.5; y += pb, rij++) {
      const h = Math.min(pb, y0 + H - y)
      plankRijen.push(<rect key={rij} x={x0} y={y} width={W} height={h} fill={rij % 2 ? '#F9F4E8' : '#FBF8F0'} />)
      plankNaden.push(`M${x0} ${y}H${x0 + W}`)
      for (let x = x0 + (rij % 2 ? pl / 2 : pl * 0.85); x < x0 + W - 2; x += pl) plankNaden.push(`M${x.toFixed(1)} ${y}V${y + h}`)
    }
  }

  // — wanden: kaal rechthoekig met evenwijdige "muurdikte" buitenom (binnenmaat blijft exact L × B)
  const muur = `M${x0 - t} ${y0 - t}H${x0 + W + t}V${y0 + H + t}H${x0 - t}ZM${x0} ${y0}V${y0 + H}H${x0 + W}V${y0}Z`

  const wandRect = (wand: Wand, start: number, breedte: number) => {
    const s = px(start)
    const b = px(breedte)
    switch (wand) {
      case 'boven': return { x: x0 + s, y: y0 - t, w: b, h: t }
      case 'onder': return { x: x0 + s, y: y0 + H, w: b, h: t }
      case 'links': return { x: x0 - t, y: y0 + s, w: t, h: b }
      case 'rechts': return { x: x0 + W, y: y0 + s, w: t, h: b }
    }
  }

  const raam = (o: PlanOpening, i: number) => {
    const r = wandRect(o.wand, o.start, o.breedte)
    const hor = o.wand === 'boven' || o.wand === 'onder'
    return (
      <g key={`r${i}`}>
        <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={GLAS} />
        {hor ? (
          <>
            <line x1={r.x} y1={r.y + 0.5} x2={r.x + r.w} y2={r.y + 0.5} stroke={INK} strokeWidth="1" />
            <line x1={r.x} y1={r.y + r.h / 2} x2={r.x + r.w} y2={r.y + r.h / 2} stroke={INK} strokeWidth="0.9" />
            <line x1={r.x} y1={r.y + r.h - 0.5} x2={r.x + r.w} y2={r.y + r.h - 0.5} stroke={INK} strokeWidth="1" />
            <line x1={r.x} y1={r.y} x2={r.x} y2={r.y + r.h} stroke={INK} strokeWidth="1.6" />
            <line x1={r.x + r.w} y1={r.y} x2={r.x + r.w} y2={r.y + r.h} stroke={INK} strokeWidth="1.6" />
          </>
        ) : (
          <>
            <line x1={r.x + 0.5} y1={r.y} x2={r.x + 0.5} y2={r.y + r.h} stroke={INK} strokeWidth="1" />
            <line x1={r.x + r.w / 2} y1={r.y} x2={r.x + r.w / 2} y2={r.y + r.h} stroke={INK} strokeWidth="0.9" />
            <line x1={r.x + r.w - 0.5} y1={r.y} x2={r.x + r.w - 0.5} y2={r.y + r.h} stroke={INK} strokeWidth="1" />
            <line x1={r.x} y1={r.y} x2={r.x + r.w} y2={r.y} stroke={INK} strokeWidth="1.6" />
            <line x1={r.x} y1={r.y + r.h} x2={r.x + r.w} y2={r.y + r.h} stroke={INK} strokeWidth="1.6" />
          </>
        )}
      </g>
    )
  }

  /** richting binnen (n) en langs de wand vanaf het scharnier (u) */
  const deurAssen = (o: PlanOpening) => {
    const n = o.wand === 'onder' ? [0, -1] : o.wand === 'boven' ? [0, 1] : o.wand === 'links' ? [1, 0] : [-1, 0]
    const langs = o.wand === 'onder' || o.wand === 'boven' ? [1, 0] : [0, 1]
    const u = o.scharnier === 'begin' ? langs : langs.map((v) => -v)
    const s = px(o.scharnier === 'begin' ? o.start : o.start + o.breedte)
    const hx = o.wand === 'links' ? x0 : o.wand === 'rechts' ? x0 + W : x0 + s
    const hy = o.wand === 'boven' ? y0 : o.wand === 'onder' ? y0 + H : y0 + s
    return { n, u, hx, hy }
  }
  const deurGat = (o: PlanOpening, i: number) => {
    const r = wandRect(o.wand, o.start, o.breedte)
    const hor = o.wand === 'boven' || o.wand === 'onder'
    return (
      <g key={`dg${i}`}>
        <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="#FFFFFF" />
        {hor ? (
          <>
            <line x1={r.x} y1={r.y} x2={r.x} y2={r.y + r.h} stroke={INK} strokeWidth="1.6" />
            <line x1={r.x + r.w} y1={r.y} x2={r.x + r.w} y2={r.y + r.h} stroke={INK} strokeWidth="1.6" />
          </>
        ) : (
          <>
            <line x1={r.x} y1={r.y} x2={r.x + r.w} y2={r.y} stroke={INK} strokeWidth="1.6" />
            <line x1={r.x} y1={r.y + r.h} x2={r.x + r.w} y2={r.y + r.h} stroke={INK} strokeWidth="1.6" />
          </>
        )}
      </g>
    )
  }
  const deurZwaaiSvg = (o: PlanOpening, i: number) => {
    const { n, u, hx, hy } = deurAssen(o)
    const r = px(o.breedte)
    const tipX = hx + n[0] * r
    const tipY = hy + n[1] * r
    const eX = hx + u[0] * r
    const eY = hy + u[1] * r
    const sweep = n[0] * u[1] - n[1] * u[0] > 0 ? 1 : 0
    return (
      <g key={`dz${i}`}>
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
    switch (it.wand) {
      case 'links': return `translate(${x0} ${y0 + m})`
      case 'rechts': return `translate(${x0 + W} ${y0 + m}) rotate(180)`
      case 'boven': return `translate(${x0 + m} ${y0}) rotate(90)`
      case 'onder': return `translate(${x0 + m} ${y0 + H}) rotate(-90)`
    }
  }
  const sanitair = (it: WandItem, i: number) => {
    const d = px(it.diepte)
    const b = px(it.breedte)
    const stroke = { stroke: LIJN, strokeWidth: 1.2 }
    let inhoud: ReactNode = null
    if (it.soort === 'toilet') {
      const tank = px(0.17)
      const kom = d - tank
      inhoud = (
        <>
          <rect x={0.6} y={-b * 0.47} width={tank} height={b * 0.94} rx="2.5" fill={KAST} {...stroke} />
          <circle cx={tank * 0.5} cy={0} r={Math.max(1.6, S * 0.012)} fill={LIJN} />
          <ellipse cx={tank + kom / 2} cy={0} rx={kom / 2 - 0.6} ry={b * 0.47} fill="#FFFFFF" {...stroke} />
          <ellipse cx={tank + kom / 2 + 1} cy={0} rx={kom / 2 - px(0.07)} ry={b * 0.47 - px(0.05)} fill="#F2F7FA" stroke={LIJN} strokeWidth="0.8" />
        </>
      )
    } else if (it.soort === 'wastafel') {
      inhoud = (
        <>
          <rect x={0.6} y={-b / 2} width={d} height={b} rx="3" fill={KAST} {...stroke} />
          <ellipse cx={d * 0.58} cy={0} rx={Math.min(px(0.2), b * 0.3)} ry={Math.min(px(0.14), d * 0.3)} fill="#FFFFFF" {...stroke} strokeWidth="1" />
          <circle cx={d * 0.58} cy={0} r="1.4" fill={LIJN} />
          <rect x={d * 0.14} y="-2.2" width="5" height="4.4" rx="2" fill="#FFFFFF" stroke={LIJN} strokeWidth="0.9" />
        </>
      )
    } else if (it.soort === 'fontein') {
      inhoud = (
        <>
          <rect x={0.6} y={-b / 2} width={d} height={b} rx="3" fill={KAST} {...stroke} />
          <ellipse cx={d * 0.58} cy={0} rx={Math.max(3, d * 0.3)} ry={Math.max(3, b * 0.28)} fill="#FFFFFF" stroke={LIJN} strokeWidth="0.9" />
          <circle cx={d * 0.2} cy={0} r="1.5" fill={LIJN} />
        </>
      )
    } else {
      // ligbad: lange zijde tegen de wand, kraan aan één kant
      const ri = px(0.06)
      inhoud = (
        <>
          <rect x={0.6} y={-b / 2} width={d} height={b} rx={px(0.1)} fill="#FFFFFF" {...stroke} />
          <rect x={ri} y={-b / 2 + ri} width={d - ri * 2} height={b - ri * 2} rx={px(0.16)} fill="#EEF5F8" stroke={LIJN} strokeWidth="0.8" />
          <circle cx={d * 0.5} cy={b / 2 - px(0.17)} r="2.6" fill="#FFFFFF" stroke={LIJN} strokeWidth="0.9" />
          <circle cx={d * 0.5 - 4} cy={-b / 2 + px(0.1)} r="1.5" fill={LIJN} />
          <circle cx={d * 0.5 + 4} cy={-b / 2 + px(0.1)} r="1.5" fill={LIJN} />
        </>
      )
    }
    return <g key={`${it.soort}${i}`} transform={wandTransform(it)}>{inhoud}</g>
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

  // — douche
  const dc = ind.douche
  const toonDoucheLabel = !!dc && px(dc.w) > 56 && px(dc.h) > 52

  // — maatlijnen
  const maatlabel = (w: number) => `${getal(w)} m`

  const dimY = y0 - t - band - 22
  const dimX = x0 - t - ov - 22

  // — schaalbalk
  const schaalM = L < 0.9 && B < 0.9 ? 0.5 : (W < S * 1.4 ? 0.5 : 1)
  const toonSchaal = px(schaalM) <= W && W >= 60
  const schaalY = y0 + H + t + ov + 17

  const rasterHint = planken
    ? 'planken ca. 1,2 × 0,2 m'
    : toonRaster && vloertegel ? `tegel ${getal(vloertegel.lengte, 1)} × ${getal(vloertegel.breedte, 1)} cm` : ''

  // — schilderwanden
  const letters: Record<WandZijde, string> = { boven: 'A', rechts: 'B', onder: 'C', links: 'D', plafond: '' }
  const schilderLaag = schilderWanden && (
    <>
      {schilderWanden.filter((w) => w.zijde !== 'plafond').map((wand) => {
        const kant = wand.zijde as Wand
        const gekozen = geselecteerdeWand === kant
        const r = kant === 'boven' ? { x: x0 - t, y: y0 - t, w: W + 2 * t, h: t } : kant === 'onder' ? { x: x0 - t, y: y0 + H, w: W + 2 * t, h: t } : kant === 'links' ? { x: x0 - t, y: y0, w: t, h: H } : { x: x0 + W, y: y0, w: t, h: H }
        const vul = wand.schilderen ? wand.kleur.hex : `url(#${arc})`
        return (
          <g key={`wb${kant}`}>
            {gekozen && <rect x={r.x - 2.5} y={r.y - 2.5} width={r.w + 5} height={r.h + 5} rx="2" fill="none" stroke={GEEL} strokeWidth="4" />}
            <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={vul} stroke={INK} strokeWidth="1.3" />
          </g>
        )
      })}
    </>
  )
  const schilderPillen = schilderWanden && schilderWanden.map((wand) => {
    const kant = wand.zijde
    const gekozen = geselecteerdeWand === kant
    const tekst = wand.zijde === 'plafond' ? `Plafond · ${wand.schilderen ? (wand.kleur.code || wand.kleur.naam || 'kleur kiezen') : 'niet schilderen'}` : `${letters[kant]} · ${wand.schilderen ? (wand.kleur.code || wand.kleur.naam || 'kleur kiezen') : 'niet schilderen'}`
    const kort = tekst.length > 30 ? `${tekst.slice(0, 29)}…` : tekst
    const pw = kort.length * 5.7 + 16
    const cx = kant === 'links' ? x0 + 17 : kant === 'rechts' ? x0 + W - 17 : x0 + W / 2
    const cy = kant === 'boven' ? y0 + 17 : kant === 'onder' ? y0 + H - 17 : kant === 'plafond' ? y0 + H / 2 : y0 + H / 2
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

  return (
    <svg viewBox={`0 0 ${vbW} ${vbH}`} className={className} role={onWand ? 'group' : 'img'} aria-label={`Plattegrond ${getal(L)} bij ${getal(B)} meter`}>
      <defs>
        <pattern id={arc} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke={schilder ? '#8A98A6' : '#E5A800'} strokeOpacity={schilder ? 0.7 : 0.5} strokeWidth="1.3" />
        </pattern>
        <pattern id={gevel} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="7" height="7" fill="#EEF1F4" />
          <line x1="0" y1="0" x2="0" y2="7" stroke={INK} strokeOpacity=".35" strokeWidth="1.1" />
        </pattern>
      </defs>

      {/* vloer */}
      <rect x={x0} y={y0} width={W} height={H} fill={tegelbaar && !schilder ? '#FFFFFF' : '#FCFAF5'} />
      {planken && plankRijen}
      {planken && <path d={plankNaden.join('')} stroke="#DCCFB4" strokeWidth="0.9" fill="none" />}
      {toonRaster && <path d={rasterPad()} stroke={VOEG} strokeWidth="0.9" fill="none" />}

      {/* plint (klikvloer/vloer): langs de wanden, onderbroken bij deuren */}
      {type === 'vloer' && scope.plinten && !schilder && (() => {
        const o = 3.2
        const stukken: string[] = []
        const rond = (wand: Wand, len: number) => {
          const gaten = ind.deuren.filter((d) => d.wand === wand).map((d) => [d.start, d.start + d.breedte]).sort((p, q) => p[0] - q[0])
          let van = 0
          const lijn = (a: number, z: number) => {
            if (z - a < 0.02) return
            const p = (m: number) => px(m)
            if (wand === 'boven') stukken.push(`M${x0 + p(a)} ${y0 + o}H${x0 + p(z)}`)
            if (wand === 'onder') stukken.push(`M${x0 + p(a)} ${y0 + H - o}H${x0 + p(z)}`)
            if (wand === 'links') stukken.push(`M${x0 + o} ${y0 + p(a)}V${y0 + p(z)}`)
            if (wand === 'rechts') stukken.push(`M${x0 + W - o} ${y0 + p(a)}V${y0 + p(z)}`)
          }
          for (const [a, z] of gaten) { lijn(van, a); van = z }
          lijn(van, len)
        }
        rond('boven', L); rond('onder', L); rond('links', B); rond('rechts', B)
        return <path d={stukken.join('')} stroke="#C98A00" strokeWidth="2.4" strokeLinecap="butt" fill="none" />
      })()}

      {/* keuken: aanrecht langs de bovenwand (en zo nodig de rechterwand) */}
      {ar && (
        <g>
          <path d={aanrechtPad()} fill={KAST} stroke={LIJN} strokeWidth="1.2" strokeLinejoin="round" />
          <path d={kastNaden()} stroke={LIJN} strokeOpacity=".45" strokeWidth="0.8" />
          {scope.spatwand && (
            <path d={`M${x0 + 1} ${y0 + 2.6}H${x0 + px(ar.boven) - 1}${ar.rechts > 0 ? `M${x0 + W - 2.6} ${y0 + 1}V${y0 + diep + px(ar.rechts)}` : ''}`} stroke={GEEL} strokeWidth="5" strokeLinecap="butt" fill="none" />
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

      {/* douche: tegelzone met afvoer, glaswand en hoofddouche */}
      {dc && (
        <g>
          <rect x={x0 + px(dc.x)} y={y0 + px(dc.y)} width={px(dc.w)} height={px(dc.h)} fill={GEEL_ZACHT} />
          <rect x={x0 + px(dc.x)} y={y0 + px(dc.y)} width={px(dc.w)} height={px(dc.h)} fill={`url(#${arc})`} />
          <rect x={x0 + px(dc.x)} y={y0 + px(dc.y)} width={px(dc.w)} height={px(dc.h)} fill="none" stroke="#C98A00" strokeWidth="1" strokeDasharray="4 3" />
          {/* glaswand langs de voorkant (open aan de ingangskant) */}
          <line x1={x0 + px(dc.x) + px(dc.w) * 0.2} y1={y0 + px(dc.h)} x2={x0 + px(dc.x + dc.w)} y2={y0 + px(dc.h)} stroke="#7DB6CF" strokeWidth="4.2" strokeLinecap="round" />
          <line x1={x0 + px(dc.x) + px(dc.w) * 0.2} y1={y0 + px(dc.h)} x2={x0 + px(dc.x + dc.w)} y2={y0 + px(dc.h)} stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity=".85" />
          {/* afvoer */}
          <g transform={`translate(${x0 + px(dc.x) + px(dc.w) / 2} ${y0 + px(dc.h) * (toonDoucheLabel ? 0.72 : 0.6)})`}>
            <circle r="5.2" fill="#FFFFFF" stroke={LIJN} strokeWidth="1" />
            <path d="M-3.2 0H3.2M0 -3.2V3.2" stroke={LIJN} strokeWidth="0.8" />
          </g>
          {/* hoofddouche */}
          <g transform={`translate(${x0 + px(dc.x + dc.w) - 13} ${y0 + 13})`}>
            <circle r="6.5" fill="#FFFFFF" stroke={LIJN} strokeWidth="1.1" />
            <circle r="2.4" fill={LIJN} />
          </g>
          {toonDoucheLabel && (
            <text x={x0 + px(dc.x) + px(dc.w) / 2} y={y0 + px(dc.h) * 0.4} textAnchor="middle" fontSize="9.5" fontWeight="700" letterSpacing="1.3" fill={GEEL_DIEP} fontFamily={FONT}>DOUCHE</text>
          )}
        </g>
      )}

      {ind.items.map(sanitair)}

      {/* overstek van het dak (aanbouw) */}
      {aanb && aanb.overstek > 0 && (
        <path d={`M${x0 - t - ov} ${y0 - t}V${y0 + H + t + ov}H${x0 + W + t + ov}V${y0 - t}`} fill="none" stroke="#C98A00" strokeWidth="1.3" strokeDasharray="6 4" />
      )}

      {/* bestaande woning (aanbouw) */}
      {aanb && (
        <g>
          <rect x={x0 - t - 14} y={y0 - t - band} width={W + 2 * t + 28} height={band} fill={`url(#${gevel})`} stroke={INK} strokeWidth="1.2" />
          <text x={x0 + W / 2} y={y0 - t - band / 2 + 3.6} textAnchor="middle" fontSize="9.5" fontWeight="700" letterSpacing="1.4" fill={INK} stroke="#EEF1F4" strokeWidth="4" paintOrder="stroke" fontFamily={FONT}>BESTAANDE WONING</text>
        </g>
      )}

      {/* muren */}
      {schilder ? schilderLaag : <path d={muur} fill={INK} fillRule="evenodd" />}
      {nisVoorWand(ind, x0, y0, t, S)}

      {/* doorbraak in de bestaande gevel (aanbouw) */}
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
      {ind.deuren.map(deurZwaaiSvg)}

      {schilderPillen}

      {/* ruimtenaam en oppervlak, op een vrije plek */}
      {!schilder && naam && (
        <g transform={`translate(${x0 + px(label.x)} ${y0 + px(label.y)})`} fontFamily={FONT} textAnchor="middle" stroke="#FFFFFF" strokeWidth="5" paintOrder="stroke" strokeLinejoin="round">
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
        <g transform={`translate(${x0 + px(ar.boven) / 2} ${y0 + diep + 12})`} fontFamily={FONT} textAnchor="middle" stroke="#FFFFFF" strokeWidth="4" paintOrder="stroke">
          <text fontSize="10" fontWeight="700" fill={GEEL_DIEP}>aanrecht {maatlabel(ar.totaal)}{scope.spatwand ? ' · spatwand' : ''}</text>
        </g>
      )}

      {/* maatlijnen: duimstok met streepjes */}
      <g stroke={INK} strokeOpacity=".4" strokeWidth="0.8">
        <line x1={x0} y1={y0 - t - band - 2} x2={x0} y2={dimY - 6} />
        <line x1={x0 + W} y1={y0 - t - band - 2} x2={x0 + W} y2={dimY - 6} />
        <line x1={x0 - t - ov - 2} y1={y0} x2={dimX - 6} y2={y0} />
        <line x1={x0 - t - ov - 2} y1={y0 + H} x2={dimX - 6} y2={y0 + H} />
      </g>
      <Liniaal lengteM={L} cx={x0 + W / 2} cy={dimY} tekst={maatlabel(L)} S={S} bg={bg} />
      <Liniaal lengteM={B} cx={dimX} cy={y0 + H / 2} vert tekst={maatlabel(B)} S={S} bg={bg} />

      {/* schaalbalk en hint */}
      <g fontFamily={FONT}>
        {toonSchaal && (
          <g transform={`translate(${x0} ${schaalY})`}>
            {[0, 1].map((i) => <rect key={i} x={(px(schaalM) / 2) * i} y="-3" width={px(schaalM) / 2} height="6" fill={i ? INK : GEEL} stroke={INK} strokeWidth="0.9" />)}
            <text x={px(schaalM) + 6} y="3.8" fontSize="10.5" fontWeight="700" fill="#5B6E80">{schaalM === 1 ? '1 m' : '50 cm'}</text>
          </g>
        )}
        {aanb && aanb.overstek > 0 && (
          <text x={x0 + W} y={y0 + H + t + ov + 14} textAnchor="end" fontSize="10.5" fontWeight="600" fill={GEEL_DIEP}>dakoverstek {maatlabel(aanb.overstek)}</text>
        )}
        {rasterHint && W >= 200 && !(aanb && aanb.overstek > 0) && (
          <text x={x0 + W} y={schaalY + 3.8} textAnchor="end" fontSize="10.5" fontWeight="600" fill="#5B6E80">{rasterHint}</text>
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
    <g transform={`translate(${cx} ${cy}) ${vert ? 'rotate(-90)' : ''}`}>
      <rect x={-len / 2} y={-3} width={len} height={6} rx="1" fill={GEEL} stroke={INK} strokeWidth="0.9" />
      <path d={ticks.join('')} transform={`translate(${-len / 2} 0)`} stroke={INK} strokeWidth="0.8" fill="none" />
      <rect x={-pw / 2} y={-9.5} width={pw} height={19} rx="9.5" fill={bg} stroke={INK} strokeWidth="1" />
      <text x="0" y="4.2" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={INK} fontFamily={FONT}>{tekst}</text>
    </g>
  )
}

/** Inbouwnis in de douchewand: een uitsparing in de muur achter de douche. */
function nisVoorWand(ind: Indeling, x0: number, y0: number, t: number, S: number) {
  if (!ind.nis) return null
  const x = x0 + ind.nis.x * S
  const w = ind.nis.w * S
  return (
    <g>
      <rect x={x} y={y0 - t + 1.5} width={w} height={t - 1.5} fill={GEEL_ZACHT} stroke="#C98A00" strokeWidth="1" />
      <line x1={x + 2} y1={y0 - t + 3.6} x2={x + w - 2} y2={y0 - t + 3.6} stroke="#C98A00" strokeWidth="1" />
    </g>
  )
}

