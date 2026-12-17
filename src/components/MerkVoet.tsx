import { LogoMark } from './Logo'

/**
 * Merkvoet onderaan klantdocumenten (offerte, factuur, meerwerkbon,
 * opleverdossier): gele duimstok-lijn, huisje zonder kerstmuts en de
 * merkregel. De vakman blijft de afzender bovenaan; Maatklaar staat klein
 * onderaan, altijd op dezelfde plek. Uit te zetten in Instellingen.
 */
export function MerkVoet({ aan = true }: { aan?: boolean }) {
  if (!aan) return null
  return (
    <footer className="avoid-break mt-8" data-testid="merkvoet">
      <div className="duimstok rounded-full" aria-hidden="true" />
      <a
        href="https://maatklaar.nl"
        target="_blank"
        rel="noopener"
        className="mt-3 flex items-center gap-2.5"
        aria-label="Gemaakt met Maatklaar — offerte klaar voor je wegrijdt · maatklaar.nl"
      >
        <LogoMark className="h-8 w-8 shrink-0" />
        <span className="leading-tight">
          <span className="block text-[0.82rem] font-bold text-ink">Gemaakt met Maatklaar</span>
          <span className="block text-[0.72rem] text-ink-muted">Offerte klaar voor je wegrijdt · maatklaar.nl</span>
        </span>
      </a>
    </footer>
  )
}
