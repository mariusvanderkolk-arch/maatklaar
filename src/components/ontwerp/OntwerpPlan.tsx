/** 2D-plattegrond (bovenaanzicht) van een ontwerp. Alleen-lezen of, met handlers, als basis voor de editor. */
import { memo, useMemo, type PointerEvent as RPointerEvent, type ReactNode, type Ref } from 'react'
import { formaatCm, type Onderlegger } from '../../lib/ontwerp/onderlegger'
import { afstanden, halveMaat, ITEMS, kleurVan, WAND_DIKTE, type Kamer, type Ontwerp, type OntwerpItem } from '../../lib/ontwerp/model'
import { vloerAfbeelding } from '../../lib/ontwerp/tegels'
import { Symbool, SymboolDefs } from './symbolen'

const WAND = '#12263A'
const MAAT = '#12263A'
const GEEL = '#FFC41F'
const INK_ZACHT = '#5B6E80'
const FONT = 'Inter Variable, Inter, system-ui, sans-serif'

export const PLAN_MARGE = WAND_DIKTE + 46

const isHoog = (it: OntwerpItem) => it.type === 'spiegel' || it.type === 'bovenkast'

interface Props {
  kamer: Kamer
  ontwerp: Ontwerp
  geselecteerd?: string | null
  /** cm per schermpixel (voor lijndiktes/handgrepen/tekst); standaard berekend uit een breedte van 420 px */
  schaal?: number
  viewBox?: [number, number, number, number]
  toonMaten?: boolean
  className?: string
  svgRef?: Ref<SVGSVGElement>
  titel?: string
  onItemDown?: (e: RPointerEvent, id: string) => void
  onDraaiDown?: (e: RPointerEvent, id: string) => void
  onAchtergrondDown?: (e: RPointerEvent) => void
  interactief?: boolean
  preserveAspectRatio?: string
  onMove?: (e: RPointerEvent) => void
  onUp?: (e: RPointerEvent) => void
  /** eigen tekening (alleen in de editor; wordt niet meegenomen in de PNG-export) */
  onderlegger?: Onderlegger & { url: string }
  /** extra UI-laag bovenop (bijv. kalibratiepunten); wordt niet geëxporteerd */
  bovenlaag?: ReactNode
}

/** Duimstok-maatlijn voor de ruimte: gele balk met streepjes (10 cm, 50 cm, meter) en een label in het midden. Alleen horizontaal of (met `vert`) gedraaid. */
function Liniaal({ cx, cy, lengte, tekst, s, vert }: { cx: number; cy: number; lengte: number; tekst: string; s: number; vert?: boolean }) {
  const stap = lengte / 10 / s > 3 ? 10 : 50
  const ticks: string[] = []
  for (let c = 0; c <= lengte + 0.01; c += stap) {
    const meter = c % 100 === 0
    const half = c % 50 === 0
    const h = (meter ? 7 : half ? 5 : 3) * s
    ticks.push(`M${c} ${3 * s}V${3 * s - h}`)
  }
  const fs = 12.5 * s
  const bw = tekst.length * fs * 0.6 + 16 * s
  return (
    <g data-maat transform={`translate(${cx} ${cy}) ${vert ? 'rotate(-90)' : ''}`}>
      <rect x={-lengte / 2} y={-3 * s} width={lengte} height={6 * s} rx={s} fill={GEEL} stroke={MAAT} strokeWidth={0.9 * s} />
      <path d={ticks.join('')} transform={`translate(${-lengte / 2} 0)`} stroke={MAAT} strokeWidth={0.8 * s} fill="none" />
      <rect x={-bw / 2} y={-fs * 0.78} width={bw} height={fs * 1.56} rx={fs * 0.78} fill="#FFFDF9" stroke={MAAT} strokeWidth={1 * s} />
      <text x={0} y={fs * 0.37} textAnchor="middle" fontSize={fs} fontFamily={FONT} fontWeight={700} fill={MAAT}>
        {tekst}
      </text>
    </g>
  )
}

/** Vrije plek (cm) voor het oppervlaktelabel: zo dicht mogelijk bij het midden en buiten alle onderdelen. */
function labelPlek(kamer: Kamer, items: OntwerpItem[], w: number, h: number): { x: number; y: number } | null {
  const dozen = items.filter((it) => ITEMS[it.type].montage !== 'in').map((it) => { const { hx, hy } = halveMaat(it); return { x0: it.x - hx - 5, x1: it.x + hx + 5, y0: it.y - hy - 5, y1: it.y + hy + 5 } })
  let beste: { x: number; y: number; d: number } | null = null
  for (let a = 1; a <= 13; a++) {
    for (let b = 1; b <= 13; b++) {
      const x = (kamer.L * a) / 14
      const y = (kamer.B * b) / 14
      if (x - w / 2 < 6 || x + w / 2 > kamer.L - 6 || y - h / 2 < 6 || y + h / 2 > kamer.B - 6) continue
      if (dozen.some((d) => x - w / 2 < d.x1 && x + w / 2 > d.x0 && y - h / 2 < d.y1 && y + h / 2 > d.y0)) continue
      const d = (x - kamer.L / 2) ** 2 + ((y - kamer.B / 2) * 1.3) ** 2
      if (!beste || d < beste.d) beste = { x, y, d }
    }
  }
  return beste
}

function Maatlijn({ x1, y1, x2, y2, tekst, s, kant = -1, kleur = MAAT }: { x1: number; y1: number; x2: number; y2: number; tekst: string; s: number; kant?: number; kleur?: string }) {
  const hor = Math.abs(y2 - y1) < Math.abs(x2 - x1)
  const lengte = hor ? Math.abs(x2 - x1) : Math.abs(y2 - y1)
  if (lengte < 1) return null
  const t = 5 * s
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const fs = 11 * s
  const bw = tekst.length * fs * 0.58 + 8 * s
  const past = lengte > bw + 6 * s
  return (
    <g data-maat>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={kleur} strokeWidth={0.9 * s} />
      {hor ? (
        <>
          <line x1={x1} y1={y1 - t} x2={x1} y2={y1 + t} stroke={kleur} strokeWidth={0.9 * s} />
          <line x1={x2} y1={y2 - t} x2={x2} y2={y2 + t} stroke={kleur} strokeWidth={0.9 * s} />
        </>
      ) : (
        <>
          <line x1={x1 - t} y1={y1} x2={x1 + t} y2={y1} stroke={kleur} strokeWidth={0.9 * s} />
          <line x1={x2 - t} y1={y2} x2={x2 + t} y2={y2} stroke={kleur} strokeWidth={0.9 * s} />
        </>
      )}
      <g transform={`translate(${hor ? mx : mx + (past ? 0 : kant * (bw / 2 + 4 * s))} ${hor ? my + (past ? 0 : kant * (fs + 2 * s)) : my}) ${hor ? '' : 'rotate(-90)'}`}>
        <rect x={-bw / 2} y={-fs * 0.72} width={bw} height={fs * 1.44} rx={fs * 0.72} fill="#FFFDF9" stroke={kleur} strokeWidth={0.5 * s} opacity={0.95} />
        <text x={0} y={fs * 0.36} textAnchor="middle" fontSize={fs} fontFamily="Inter Variable, Inter, system-ui, sans-serif" fontWeight={600} fill="#4A3F35">
          {tekst}
        </text>
      </g>
    </g>
  )
}

function OntwerpPlanBasis({ kamer, ontwerp, geselecteerd, schaal, viewBox, toonMaten = true, className = '', svgRef, titel, onItemDown, onDraaiDown, onAchtergrondDown, interactief, preserveAspectRatio, onMove, onUp, onderlegger, bovenlaag }: Props) {
  const { L, B } = kamer
  // genoeg ruimte voor maatlijn en schaalbalk, ook bij grote ruimtes (de lijndiktes en teksten schalen mee)
  let m = PLAN_MARGE
  for (let i = 0; i < 3; i++) m = Math.max(PLAN_MARGE, WAND_DIKTE + 40 * ((L + 2 * m) / 420))
  const vb = viewBox ?? [-m, -m, L + 2 * m, B + 2 * m]
  const s = schaal ?? vb[2] / 420
  const T = WAND_DIKTE
  const vloer = useMemo(() => vloerAfbeelding(ontwerp.vloer, L, B), [ontwerp.vloer, L, B])
  const wandKleur = kleurVan(ontwerp.wand.kleur)
  const vloerKleur = kleurVan(ontwerp.vloer.kleur)
  const betegeld = kamer.tegelH > 0
  const laag = ontwerp.items.filter((it) => ITEMS[it.type].montage !== 'in' && !isHoog(it))
  const hoog = ontwerp.items.filter((it) => isHoog(it))
  const openingen = ontwerp.items.filter((it) => ITEMS[it.type].montage === 'in')
  const sel = ontwerp.items.find((it) => it.id === geselecteerd)
  const m2tekst = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1 }).format((L * B) / 10000)
  const chipTekst = `${m2tekst} m²`
  const chipW = (chipTekst.length * 7.6 + 18) * s
  const chipH = 22 * s
  const chip = !interactief && toonMaten ? labelPlek(kamer, ontwerp.items, chipW, chipH) : null

  const item = (it: OntwerpItem) => (
    <g
      key={it.id}
      transform={`translate(${it.x} ${it.y}) rotate(${it.rot})`}
      filter={ITEMS[it.type].montage === 'in' || it.type === 'douche-inloop' ? undefined : 'url(#sw-schaduw)'}
      onPointerDown={onItemDown ? (e) => onItemDown(e, it.id) : undefined}
      style={interactief ? { cursor: 'grab' } : undefined}
      data-item={it.id}
    >
      {/* ruimer raakvlak voor vingers */}
      {interactief && <rect x={-it.w / 2 - 4} y={-it.d / 2 - 4} width={it.w + 8} height={it.d + 8} fill="transparent" />}
      {ontwerp.achterwand && ITEMS[it.type].groep === 'keuken' && it.type !== 'bovenkast' && (
        <rect x={-it.w / 2} y={-it.d / 2 - 4} width={it.w} height={4} fill={ontwerp.achterwand.metaal ? '#B9BFC4' : kleurVan(ontwerp.achterwand.kleur).basis} stroke={ontwerp.achterwand.metaal ? '#8E959B' : kleurVan(ontwerp.achterwand.kleur).voeg} strokeWidth={0.4} data-achterwand />
      )}
      <Symbool type={it.type} w={it.w} d={it.d} buiten={it.draai === 'buiten'} rechts={it.scharnier === 'rechts'} />
    </g>
  )

  let selectie = null
  if (sel) {
    const { hx, hy } = halveMaat(sel)
    const a = afstanden(sel, kamer)
    const opening = ITEMS[sel.type].montage === 'in'
    const handR = 11 * s
    const rad = (sel.rot * Math.PI) / 180
    // draaihandvat voor het item (lokaal +y), buiten het item
    const afst = sel.d / 2 + 26 * s
    const hxp = sel.x - Math.sin(rad) * afst
    const hyp = sel.y + Math.cos(rad) * afst
    selectie = (
      <g data-ui>
        <rect x={sel.x - hx - 2 * s} y={sel.y - hy - 2 * s} width={hx * 2 + 4 * s} height={hy * 2 + 4 * s} rx={3 * s} fill="none" stroke="#B8893E" strokeWidth={1.6 * s} strokeDasharray={`${5 * s} ${3 * s}`} />
        {toonMaten && !opening && (
          <>
            {a.links > 0 && <Maatlijn x1={0} y1={sel.y} x2={sel.x - hx} y2={sel.y} tekst={`${a.links}`} s={s} kleur="#B8893E" />}
            {a.rechts > 0 && <Maatlijn x1={sel.x + hx} y1={sel.y} x2={L} y2={sel.y} tekst={`${a.rechts}`} s={s} kleur="#B8893E" />}
            {a.boven > 0 && <Maatlijn x1={sel.x} y1={0} x2={sel.x} y2={sel.y - hy} tekst={`${a.boven}`} s={s} kleur="#B8893E" />}
            {a.onder > 0 && <Maatlijn x1={sel.x} y1={sel.y + hy} x2={sel.x} y2={B} tekst={`${a.onder}`} s={s} kleur="#B8893E" />}
          </>
        )}
        {toonMaten && opening && (
          <Maatlijn
            x1={sel.rot % 180 === 0 ? sel.x - sel.w / 2 : sel.x + (sel.rot === 90 ? -T : T) * 1.8}
            y1={sel.rot % 180 === 0 ? sel.y + (sel.rot === 0 ? T : -T) * 1.8 : sel.y - sel.w / 2}
            x2={sel.rot % 180 === 0 ? sel.x + sel.w / 2 : sel.x + (sel.rot === 90 ? -T : T) * 1.8}
            y2={sel.rot % 180 === 0 ? sel.y + (sel.rot === 0 ? T : -T) * 1.8 : sel.y + sel.w / 2}
            tekst={`${Math.round(sel.w)}`}
            s={s}
            kleur="#B8893E"
          />
        )}
        {onDraaiDown && !opening && (
          <g onPointerDown={(e) => onDraaiDown(e, sel.id)} style={{ cursor: 'grab' }}>
            <line x1={sel.x - Math.sin(rad) * (sel.d / 2)} y1={sel.y + Math.cos(rad) * (sel.d / 2)} x2={hxp} y2={hyp} stroke="#B8893E" strokeWidth={1.2 * s} />
            <circle cx={hxp} cy={hyp} r={handR * 1.8} fill="transparent" />
            <circle cx={hxp} cy={hyp} r={handR} fill="#FFFDF9" stroke="#B8893E" strokeWidth={1.6 * s} />
            <path
              d={`M${hxp - handR * 0.45} ${hyp - handR * 0.1}A${handR * 0.5} ${handR * 0.5} 0 1 1 ${hxp + handR * 0.1} ${hyp + handR * 0.48}`}
              fill="none"
              stroke="#B8893E"
              strokeWidth={1.4 * s}
              strokeLinecap="round"
            />
            <path d={`M${hxp - handR * 0.62} ${hyp - handR * 0.42}L${hxp - handR * 0.45} ${hyp - handR * 0.02}L${hxp - handR * 0.08} ${hyp - handR * 0.2}`} fill="none" stroke="#B8893E" strokeWidth={1.4 * s} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </g>
    )
  }

  return (
    <svg
      ref={svgRef}
      viewBox={vb.join(' ')}
      preserveAspectRatio={preserveAspectRatio}
      className={className}
      role="img"
      aria-label={titel ?? `Plattegrond ${L} × ${B} cm`}
      xmlns="http://www.w3.org/2000/svg"
      style={interactief ? { touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' } : undefined}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <defs>
        <SymboolDefs blad={ontwerp.blad ? { ...kleurVan(ontwerp.blad.kleur), metaal: (ontwerp.blad.metaal ?? 0) > 0.5 } : undefined} />
        <pattern id="sw-raster" width={10} height={10} patternUnits="userSpaceOnUse">
          <circle cx={5} cy={5} r={0.55} fill="#D9CDBB" />
        </pattern>
      </defs>
      <rect data-achtergrond x={vb[0] - vb[2]} y={vb[1] - vb[3]} width={vb[2] * 3} height={vb[3] * 3} fill="#FBF8F2" onPointerDown={onAchtergrondDown} />
      {interactief && <rect x={vb[0] - vb[2]} y={vb[1] - vb[3]} width={vb[2] * 3} height={vb[3] * 3} fill="url(#sw-raster)" pointerEvents="none" />}

      {/* vloer */}
      <g onPointerDown={onAchtergrondDown}>
        {vloer ? <image href={vloer} x={0} y={0} width={L} height={B} preserveAspectRatio="none" /> : <rect x={0} y={0} width={L} height={B} fill={vloerKleur.basis} />}
        {/* zacht licht over de vloer */}
        <rect x={0} y={0} width={L} height={B} fill="url(#sw-vloerlicht)" />
      </g>
      <defs>
        <linearGradient id="sw-wandschaduw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2B2622" stopOpacity={0.35} />
          <stop offset="1" stopColor="#2B2622" stopOpacity={0.2} />
        </linearGradient>
        <radialGradient id="sw-vloerlicht" cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.16} />
          <stop offset="1" stopColor="#3B3026" stopOpacity={0.08} />
        </radialGradient>
      </defs>
      {/* wandtegels: rand langs de binnenkant */}
      {betegeld && <rect x={1.6} y={1.6} width={L - 3.2} height={B - 3.2} fill="none" stroke={wandKleur.basis} strokeWidth={3.2} />}

      {/* oppervlakte: subtiel in de editor, als label op een vrije plek in de offerte en PNG */}
      {interactief && (
        <text x={L / 2} y={B / 2 + 4 * s} textAnchor="middle" fontSize={12 * s} fontFamily={FONT} fontWeight={600} fill="#2B2622" opacity={0.28} pointerEvents="none" data-ui>
          {`${m2tekst} m²`}
        </text>
      )}
      <g pointerEvents={interactief ? undefined : 'none'}>{laag.map(item)}</g>

      {/* wanden */}
      <path d={`M${-T} ${-T}H${L + T}V${B + T}H${-T}Z M0 0V${B}H${L}V0Z`} fillRule="evenodd" fill={WAND} onPointerDown={onAchtergrondDown} />
      {/* gele duimstok-lijn binnen langs de wand + zachte binnenschaduw */}
      <rect x={0} y={0} width={L} height={B} fill="none" stroke="url(#sw-wandschaduw)" strokeWidth={6 * s} pointerEvents="none" opacity={0.5} />
      <rect x={-0.6 * s} y={-0.6 * s} width={L + 1.2 * s} height={B + 1.2 * s} fill="none" stroke={GEEL} strokeWidth={1.8 * s} pointerEvents="none" />
      {onderlegger?.zichtbaar && (() => {
        const { w, h } = formaatCm(onderlegger)
        return (
          <image
            data-ui
            data-onderlegger
            href={onderlegger.url}
            x={onderlegger.x - w / 2}
            y={onderlegger.y - h / 2}
            width={w}
            height={h}
            opacity={onderlegger.opacity}
            transform={onderlegger.rot ? `rotate(${onderlegger.rot} ${onderlegger.x} ${onderlegger.y})` : undefined}
            preserveAspectRatio="none"
            pointerEvents="none"
          />
        )
      })()}
      <g pointerEvents={interactief ? undefined : 'none'}>{openingen.map(item)}</g>
      <g pointerEvents={interactief ? undefined : 'none'} opacity={0.92}>
        {hoog.map(item)}
      </g>

      {chip && (
        <g pointerEvents="none" transform={`translate(${chip.x} ${chip.y})`}>
          <rect x={-chipW / 2} y={-chipH / 2} width={chipW} height={chipH} rx={chipH / 2} fill="#FFFDF9" fillOpacity={0.94} stroke={MAAT} strokeWidth={1 * s} />
          <text x={0} y={chipH * 0.14 + 4 * s} textAnchor="middle" fontSize={12.5 * s} fontFamily={FONT} fontWeight={800} fill={MAAT}>{chipTekst}</text>
        </g>
      )}

      {toonMaten && (
        <g pointerEvents="none">
          <Liniaal cx={L / 2} cy={-T - 22 * s} lengte={L} tekst={`${L} cm`} s={s} />
          <Liniaal cx={-T - 22 * s} cy={B / 2} lengte={B} tekst={`${B} cm`} s={s} vert />
          {/* schaalbalk: 1 m (of 50 cm in een kleine ruimte) */}
          {!interactief && (() => {
            const sm = L < 150 ? 50 : 100
            const y = B + T + 20 * s
            return (
              <g data-maat>
                {[0, 1].map((i) => <rect key={i} x={(sm / 2) * i} y={y - 3 * s} width={sm / 2} height={6 * s} fill={i ? MAAT : GEEL} stroke={MAAT} strokeWidth={0.9 * s} />)}
                <text x={sm + 6 * s} y={y + 3.8 * s} fontSize={11 * s} fontFamily={FONT} fontWeight={700} fill={INK_ZACHT}>{sm === 100 ? '1 m' : '50 cm'}</text>
              </g>
            )
          })()}
        </g>
      )}
      {selectie}
      {bovenlaag && <g data-ui>{bovenlaag}</g>}
    </svg>
  )
}

export const OntwerpPlan = memo(OntwerpPlanBasis)

/** Zet de plattegrond om naar een PNG (data-URL), zonder selectie. */
export async function planNaarPng(svg: SVGSVGElement, breedte = 2000, achtergrond = '#FBF8F2'): Promise<string> {
  const kloon = svg.cloneNode(true) as SVGSVGElement
  kloon.querySelectorAll('[data-ui]').forEach((n) => n.remove())
  const vb = svg.viewBox.baseVal
  const hoogte = Math.round((breedte * vb.height) / vb.width)
  kloon.setAttribute('width', String(breedte))
  kloon.setAttribute('height', String(hoogte))
  // lijnen meeschalen met de afbeelding (anders haarlijnen op groot formaat)
  const stijl = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  stijl.textContent = '*{vector-effect:none!important}'
  kloon.insertBefore(stijl, kloon.firstChild)
  const tekst = new XMLSerializer().serializeToString(kloon)
  const url = URL.createObjectURL(new Blob([tekst], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = new Image()
    img.decoding = 'async'
    await new Promise<void>((res, rej) => {
      img.onload = () => res()
      img.onerror = () => rej(new Error('De plattegrond kon niet als afbeelding worden gemaakt.'))
      img.src = url
    })
    const c = document.createElement('canvas')
    c.width = breedte
    c.height = hoogte
    const ctx = c.getContext('2d')
    if (!ctx) throw new Error('Canvas niet beschikbaar')
    ctx.fillStyle = achtergrond
    ctx.fillRect(0, 0, breedte, hoogte)
    ctx.drawImage(img, 0, 0, breedte, hoogte)
    return c.toDataURL('image/png')
  } finally {
    URL.revokeObjectURL(url)
  }
}
