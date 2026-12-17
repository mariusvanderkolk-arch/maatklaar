/** Tekent de deelbare getekende-offertekaart als PNG op canvas (1080×1350). */
import type { KaartGegevens } from './offerteKaart'

const NAVY = '#12263A'
const GEEL = '#FFC41F'
const CREAM = '#FBF8F2'
const GRIJS = '#566879'
const FONT = '"Inter Variable", Inter, system-ui, sans-serif'

/** Huisje-logo (zonder kerstmuts) op canvas, zelfde vorm als LogoMark. */
function tekenHuisje(ctx: CanvasRenderingContext2D, x: number, y: number, maat: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(maat / 64, maat / 64)
  ctx.fillStyle = GEEL
  ctx.beginPath()
  ctx.roundRect(0, 0, 64, 64, 15)
  ctx.fill()
  ctx.fillStyle = '#FFF3CC'
  ctx.fill(new Path2D('M16.5 27 32 13.4 47.5 27v22a4 4 0 0 1-4 4h-23a4 4 0 0 1-4-4Z'))
  ctx.strokeStyle = NAVY
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 3.2
  ctx.stroke(new Path2D('M16.5 29.5V49a4 4 0 0 0 4 4h23a4 4 0 0 0 4-4V29.5'))
  ctx.stroke(new Path2D('M42 19.6V13.5h4.5v10'))
  ctx.lineWidth = 4.6
  ctx.stroke(new Path2D('M9.5 32 32 12l22.5 20'))
  ctx.fillStyle = NAVY
  ctx.fill(new Path2D('M27.5 53v-9a4.5 4.5 0 0 1 9 0v9Z'))
  ctx.lineWidth = 1.5
  ctx.stroke(new Path2D('M13 59.2h38M13 59.2V56M17.75 59.2v-1.9M22.5 59.2V56M27.25 59.2v-1.9M32 59.2V56M36.75 59.2v-1.9M41.5 59.2V56M46.25 59.2v-1.9M51 59.2V56'))
  ctx.restore()
}

function laadBeeld(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = rej
    img.src = src
  })
}

/** Beeld vullend (cover) in een afgerond vlak tekenen. */
function tekenBeeldVlak(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number, label: string) {
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 28)
  ctx.clip()
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(x, y, w, h)
  const schaal = Math.max(w / img.width, h / img.height)
  const bw = img.width * schaal
  const bh = img.height * schaal
  ctx.drawImage(img, x + (w - bw) / 2, y + (h - bh) / 2, bw, bh)
  ctx.restore()
  ctx.strokeStyle = '#EBE6DA'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 28)
  ctx.stroke()
  // label linksonder op het beeld
  ctx.font = `700 30px ${FONT}`
  const tw = ctx.measureText(label).width
  ctx.fillStyle = NAVY
  ctx.beginPath()
  ctx.roundRect(x + 20, y + h - 72, tw + 44, 52, 26)
  ctx.fill()
  ctx.fillStyle = '#FFFFFF'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, x + 42, y + h - 45)
}

/** Maakt de kaart als PNG (1080×1350), klaar om te delen. */
export async function maakKaartPng(g: KaartGegevens, planPng: string | null, beeld3d: string | null): Promise<string> {
  await document.fonts.ready
  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1350
  const ctx = c.getContext('2d')
  if (!ctx) throw new Error('Canvas niet beschikbaar')
  ctx.fillStyle = CREAM
  ctx.fillRect(0, 0, 1080, 1350)

  // kopbalk navy met huisje en naam
  ctx.fillStyle = NAVY
  ctx.fillRect(0, 0, 1080, 208)
  tekenHuisje(ctx, 64, 47, 114)
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `800 66px ${FONT}`
  ctx.textBaseline = 'middle'
  ctx.fillText('Maatklaar', 210, 108)
  // vinkje rechtsboven
  ctx.fillStyle = GEEL
  ctx.beginPath()
  ctx.arc(952, 104, 54, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = NAVY
  ctx.lineWidth = 13
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(922, 106)
  ctx.lineTo(944, 128)
  ctx.lineTo(986, 80)
  ctx.stroke()

  // titel
  ctx.fillStyle = NAVY
  ctx.font = `800 88px ${FONT}`
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('Offerte getekend', 64, 340)
  ctx.fillText('met Maatklaar', 64, 442)

  // klus + datum als gele pil
  const pilTekst = g.datumTekst ? `${g.klus} · ${g.datumTekst}` : g.klus
  ctx.font = `700 38px ${FONT}`
  const pilBreedte = ctx.measureText(pilTekst).width + 64
  ctx.fillStyle = GEEL
  ctx.beginPath()
  ctx.roundRect(64, 486, pilBreedte, 72, 36)
  ctx.fill()
  ctx.fillStyle = NAVY
  ctx.textBaseline = 'middle'
  ctx.fillText(pilTekst, 96, 524)

  let y = 610
  if (g.bedrijfNaam) {
    ctx.font = `700 44px ${FONT}`
    ctx.fillStyle = NAVY
    ctx.fillText(g.bedrijfNaam, 64, y + 22)
    y += 64
  }
  if (g.bedragTekst) {
    ctx.font = `800 54px ${FONT}`
    ctx.fillStyle = NAVY
    ctx.fillText(g.bedragTekst, 64, y + 27)
    y += 76
  }

  // projectbeelden: plattegrond en/of 3D, anders een groot huisje
  const beeldHoogte = 1088 - y
  const [planImg, img3d] = await Promise.all([
    planPng ? laadBeeld(planPng).catch(() => null) : Promise.resolve(null),
    beeld3d ? laadBeeld(beeld3d).catch(() => null) : Promise.resolve(null),
  ])
  if (planImg && img3d) {
    tekenBeeldVlak(ctx, planImg, 64, y, 464, beeldHoogte, 'Plattegrond')
    tekenBeeldVlak(ctx, img3d, 552, y, 464, beeldHoogte, '3D-ontwerp')
  } else if (planImg || img3d) {
    tekenBeeldVlak(ctx, (planImg ?? img3d)!, 64, y, 952, beeldHoogte, planImg ? 'Plattegrond' : '3D-ontwerp')
  } else {
    tekenHuisje(ctx, 340, y + 20, 400)
  }

  // merkvoet: duimstok-lijn, huisje en merkregel
  ctx.fillStyle = GEEL
  ctx.beginPath()
  ctx.roundRect(64, 1128, 952, 14, 7)
  ctx.fill()
  ctx.strokeStyle = NAVY
  ctx.lineWidth = 3
  for (let x = 64; x <= 1016; x += 47.6) {
    ctx.beginPath()
    ctx.moveTo(x, 1128)
    ctx.lineTo(x, x % 238 < 47.6 ? 1142 : 1138)
    ctx.stroke()
  }
  tekenHuisje(ctx, 64, 1172, 92)
  ctx.fillStyle = NAVY
  ctx.font = `800 42px ${FONT}`
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(g.merkregel, 184, 1214)
  ctx.fillStyle = GRIJS
  ctx.font = `500 34px ${FONT}`
  ctx.fillText(g.merkzin, 184, 1264)

  return c.toDataURL('image/png')
}

