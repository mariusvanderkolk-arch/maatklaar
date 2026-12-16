export function LogoMark({ className = 'h-9 w-9', kerstmuts = false }: { className?: string; kerstmuts?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="15" fill="#FFC41F" />
      <path d="M16.5 27 32 13.4 47.5 27v22a4 4 0 0 1-4 4h-23a4 4 0 0 1-4-4Z" fill="#FFF3CC"/>
      <path d="M16.5 29.5V49a4 4 0 0 0 4 4h23a4 4 0 0 0 4-4V29.5" stroke="#12263A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M42 19.6V13.5h4.5v10" stroke="#12263A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9.5 32 32 12l22.5 20" stroke="#12263A" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M27.5 53v-9a4.5 4.5 0 0 1 9 0v9Z" fill="#12263A"/>
      <path d="M13 59.2h38M13 59.2V56M17.75 59.2v-1.9M22.5 59.2V56M27.25 59.2v-1.9M32 59.2V56M36.75 59.2v-1.9M41.5 59.2V56M46.25 59.2v-1.9M51 59.2V56" stroke="#12263A" strokeWidth="1.5" strokeLinecap="round"/>
      {/* Kerstmuts, tijdelijk voor de kerstperiode 2026. Na de kerstdagen verwijderen:
          deze groep, de kerstmuts-prop hierboven en in Logo hieronder, plus dezelfde
          groep in public/favicon.svg en public/logo-mark.svg. */}
      {kerstmuts && (
        <g data-kerstmuts="true">
          <path d="M20 15.5C17.5 10.5 14.5 7.5 11 6.2 15.5 3.2 21.5 2 27 2.8 32.5 3.6 36.8 6.6 39.5 11 33 13.4 26.5 14.6 20 15.5Z" fill="#C1272D" />
          <circle cx="11" cy="6.2" r="3.6" fill="#FFFFFF" />
          <rect x="18" y="11" width="23" height="6" rx="3" fill="#FFFFFF" transform="rotate(-14 29.5 14)" />
        </g>
      )}
    </svg>
  )
}

export function Logo({ compact = false, className = '' }: { compact?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center ${compact ? 'gap-2' : 'gap-2.5'} ${className}`}>
      {/* kerstmuts: tijdelijk voor de kerstperiode 2026, na de kerstdagen weghalen */}
      <LogoMark kerstmuts className={compact ? 'h-8 w-8' : 'h-10 w-10'} />
      <span className={`flex flex-col leading-none ${compact ? 'max-[379px]:sr-only' : ''}`}>
        <span className={`font-display font-extrabold tracking-tight whitespace-nowrap text-ink ${compact ? 'text-[1.15rem] min-[400px]:text-[1.3rem]' : 'text-[1.55rem]'}`}>
          Maat<span className="rounded-[0.2em] bg-gold-300 px-[0.12em] -mx-[0.02em]">klaar</span>
        </span>
        {!compact && (
          <span className="mt-1 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-ink-muted">Opgemeten · ontworpen · offerte klaar</span>
        )}
      </span>
    </span>
  )
}
