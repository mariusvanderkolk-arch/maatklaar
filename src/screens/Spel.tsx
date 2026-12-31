import { useEffect, useRef, useState } from 'react'
import { SPEL_SCENE } from './spelScene'

const ITEMS = [
  { id: 'bierviltje', label: 'Bierviltje met meerwerk', x: 27.6, y: 65.3, grap: 'Meerwerk gevonden. Niet onder je glas leggen!' },
  { id: 'bad', label: 'Bad van 200 cm', x: 8.1, y: 49.6, grap: 'Bad gevonden. Past hij wel door de deur?' },
  { id: 'kladje', label: 'Verfrommeld kladje', x: 46.5, y: 82.5, grap: 'Kladje gevonden. De klant snapt er niks van.' },
  { id: 'laser', label: 'Laser', x: 52.6, y: 46, grap: 'Laser aan. Eerst meten, dan boren!' },
  { id: 'tegel', label: 'Scheve gele tegel', x: 50.3, y: 66.4, grap: 'Die tegel ligt scheef. Oeps.' },
  { id: 'koffie', label: 'Koffie', x: 64.9, y: 67, grap: 'Koffie! Eindelijk pauze.' },
  { id: 'duimstok', label: 'Duimstok', x: 55.6, y: 79.6, grap: 'Duimstok gevonden. Twee keer meten.' },
  { id: 'klant', label: 'Twijfelende klant', x: 21.1, y: 76.1, grap: 'Klant twijfelt. Laat plattegrond en 3D zien!' },
  { id: 'logo', label: 'Geel huisje', x: 32.1, y: 78.5, grap: 'Maatklaar huisje gevonden!' },
  { id: 'sleutel', label: 'Sleutel', x: 44, y: 90.6, grap: 'Sleutel gevonden. Wie had hem het laatst?' },
] as const

export function Spel() {
  const [gevonden, setGevonden] = useState<Set<string>>(new Set())
  const [seconden, setSeconden] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [melding, setMelding] = useState('Succes! Sleep over de plaat, zoom in en tik op wat je vindt.')
  const [hintId, setHintId] = useState<string | null>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const sleepRef = useRef<{ aan: boolean; x: number; y: number; links: number; boven: number }>({ aan: false, x: 0, y: 0, links: 0, boven: 0 })
  const klaar = gevonden.size === ITEMS.length
  const tijd = `${Math.floor(seconden / 60)}:${String(seconden % 60).padStart(2, '0')}`

  useEffect(() => {
    if (klaar) return
    const t = setInterval(() => setSeconden((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [klaar])

  const vind = (item: (typeof ITEMS)[number]) => {
    if (gevonden.has(item.id)) return
    const nieuw = new Set(gevonden)
    nieuw.add(item.id)
    setGevonden(nieuw)
    setMelding(nieuw.size === ITEMS.length ? 'Alles gevonden! De vakman kan weer aan het werk.' : item.grap)
  }

  const hint = () => {
    const over = ITEMS.filter((i) => !gevonden.has(i.id))
    if (!over.length) return
    const item = over[Math.floor(Math.random() * over.length)]
    setHintId(item.id)
    setMelding(`Hint: zoek ${item.label.toLowerCase()}`)
    document.getElementById(`spel-${item.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' })
    setTimeout(() => setHintId(null), 2200)
  }

  const opnieuw = () => {
    setGevonden(new Set())
    setSeconden(0)
    setZoom(1)
    setHintId(null)
    setMelding('Succes! Sleep over de plaat, zoom in en tik op wat je vindt.')
    viewportRef.current?.scrollTo({ top: 0, left: 0 })
  }

  return (
    <div className="bg-[#12263A] text-white">
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6">
        <p className="text-center text-sm font-black tracking-[0.18em] text-[#FFC41F] uppercase">Voor in de pauze</p>
        <h1 className="mt-2 text-center text-4xl font-black tracking-tight text-[#FFC41F] sm:text-6xl">Even pauze? Zoek de vakman!</h1>
        <p className="mx-auto mt-3 max-w-2xl text-center text-base text-white/90 sm:text-lg">
          Eén grote zoekplaat vol vakmannen, klanten en grappen. Vind de 10 verborgen dingen, van bierviltje met meerwerk tot bad van 200 cm.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full bg-white px-4 py-2 font-extrabold text-[#12263A]">Gevonden: {gevonden.size}/10</span>
          <span className="rounded-full bg-white px-4 py-2 font-extrabold text-[#12263A]">Tijd: {tijd}</span>
          <button type="button" onClick={() => setZoom((z) => Math.max(0.75, z - 0.35))} className="min-h-11 rounded-full bg-[#FFC41F] px-4 py-2 font-black text-[#12263A]">− Uitzoomen</button>
          <button type="button" onClick={() => setZoom((z) => Math.min(2.6, z + 0.35))} className="min-h-11 rounded-full bg-[#FFC41F] px-4 py-2 font-black text-[#12263A]">+ Inzoomen</button>
          <button type="button" onClick={hint} className="min-h-11 rounded-full bg-[#FFC41F] px-4 py-2 font-black text-[#12263A]">Hint</button>
          <button type="button" onClick={opnieuw} className="min-h-11 rounded-full bg-white px-4 py-2 font-black text-[#12263A]">Opnieuw</button>
        </div>
        <p aria-live="polite" className="mt-3 min-h-7 text-center font-extrabold text-[#FFC41F]">{melding}</p>

        <div
          ref={viewportRef}
          className="mt-2 max-h-[72vh] cursor-grab overflow-auto rounded-3xl border-[6px] border-[#FFC41F] bg-[#f6ead2] active:cursor-grabbing"
          style={{ WebkitOverflowScrolling: 'touch' }}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return
            const vp = viewportRef.current
            if (!vp) return
            sleepRef.current = { aan: true, x: e.clientX, y: e.clientY, links: vp.scrollLeft, boven: vp.scrollTop }
          }}
          onPointerMove={(e) => {
            const vp = viewportRef.current
            const s = sleepRef.current
            if (!vp || !s.aan) return
            vp.scrollLeft = s.links - (e.clientX - s.x)
            vp.scrollTop = s.boven - (e.clientY - s.y)
          }}
          onPointerUp={() => { sleepRef.current.aan = false }}
          onPointerLeave={() => { sleepRef.current.aan = false }}
        >
          <div className="relative min-w-[900px] sm:min-w-[760px]" style={{ width: `${zoom * 100}%` }}>
            <img
              src={SPEL_SCENE}
              alt="Rijke zoekplaat van een badkamer in aanbouw met vakmannen, klanten, baden, tegels, steigers en een werkbus"
              className="block h-auto w-full select-none"
              draggable={false}
              onClick={() => setMelding('Niks daar. Kijk goed tussen de vakmannen!')}
            />
            {ITEMS.map((item) => {
              const isGevonden = gevonden.has(item.id)
              return (
                <button
                  key={item.id}
                  id={`spel-${item.id}`}
                  type="button"
                  aria-label={item.label}
                  onClick={(e) => { e.stopPropagation(); vind(item) }}
                  className={`absolute z-10 grid h-[84px] w-[84px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 text-4xl font-black text-green-700 ${isGevonden ? 'border-green-600 bg-green-600/20 shadow-[0_0_0_3px_rgba(255,255,255,.75)]' : hintId === item.id ? 'animate-pulse border-red-500 bg-red-500/10' : 'border-transparent bg-transparent'}`}
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                >
                  {isGevonden ? '✓' : ''}
                </button>
              )
            })}
          </div>
        </div>
        <p className="mt-2 text-center text-sm text-white/85">Op mobiel: sleep met je vinger over de plaat. Met + zoom je verder in.</p>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {ITEMS.map((item) => (
            <div key={item.id} className={`rounded-2xl px-3 py-3 font-bold text-[#12263A] ${gevonden.has(item.id) ? 'bg-green-200 line-through' : 'bg-white'}`}>
              {item.label}
            </div>
          ))}
        </div>

        {klaar && (
          <section className="mt-5 rounded-3xl bg-[#FFC41F] px-5 py-6 text-center text-[#12263A]">
            <h2 className="text-3xl font-black">Alles gevonden!</h2>
            <p className="mt-2 font-bold">Je vond alles in {tijd}. De vakman kan weer aan het werk!</p>
            <p className="mt-3">Offerte ook zo snel klaar? Offerte klaar voor je wegrijdt. Gratis testen, geen account en geen betaalgegevens.</p>
            <a href="#/nieuw" className="mt-4 inline-block min-h-11 rounded-full bg-[#12263A] px-6 py-3 font-black text-white">Start gratis met Maatklaar</a>
          </section>
        )}

        <p className="mt-6 text-center text-sm text-white/80">Pauze voorbij? Met Maatklaar meet je bij de klant, laat je plattegrond en 3D zien en reken je met je eigen prijzen.</p>
      </section>
    </div>
  )
}
