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

/** Laat de browser een data-URL (bijv. PNG) downloaden. */
export function downloadDataUrl(naam: string, url: string) {
  const a = document.createElement('a')
  a.href = url
  a.download = naam
  document.body.appendChild(a)
  a.click()
  a.remove()
}
