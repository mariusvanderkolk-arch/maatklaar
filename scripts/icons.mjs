// Genereert PWA-iconen en favicon uit het logo-merk.
import sharp from 'sharp'
import fs from 'node:fs'

const merk = fs.readFileSync('public/logo-mark.svg', 'utf8')
const binnen = merk.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')

/** Icoon: het merk (gele tegel met huis en duimstok) op het hele vlak. Het merk zelf bevat al de gele tegel. */
function icoon({ rond = true, schaal = 1 } = {}) {
  const s = 512
  const m = s * schaal
  const off = (s - m) / 2
  const bg = '#FFC41F'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}">
  <rect width="${s}" height="${s}" rx="${rond ? 112 : 0}" fill="${bg}"/>
  <g transform="translate(${off} ${off}) scale(${m / 64})"><g fill="none">${binnen.replace(/<rect[^>]*rx="15"[^>]*\/>/, '')}</g></g>
</svg>`
}

fs.mkdirSync('public/icons', { recursive: true })
const maak = (svg, size, out) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(out)
await maak(icoon({ schaal: 0.78 }), 192, 'public/icons/icon-192.png')
await maak(icoon({ schaal: 0.78 }), 512, 'public/icons/icon-512.png')
await maak(icoon({ rond: false, schaal: 0.62 }), 512, 'public/icons/maskable-512.png')
await maak(icoon({ rond: false, schaal: 0.74 }), 180, 'public/icons/apple-touch-icon.png')
await maak(icoon({ schaal: 0.86 }), 32, 'public/icons/favicon-32.png')
fs.writeFileSync('public/favicon.svg', icoon({ schaal: 0.86 }))
console.log('iconen klaar')
