/** Rustige illustratie in de stijl van het huislogo (duimstokgeel en werkblauw): huis met plattegrond, meetlint en tegels. */
export function HuisIllustratie({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Illustratie: huis met plattegrond en meetlint" fill="none">
      <defs>
        <linearGradient id="hi-goud" x1="60" y1="20" x2="260" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#12263A" />
          <stop offset="1" stopColor="#12263A" />
        </linearGradient>
        <radialGradient id="hi-gloed" cx="160" cy="110" r="150" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFE699" stopOpacity="0.75" />
          <stop offset="1" stopColor="#F5F2EA" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="160" cy="110" rx="150" ry="95" fill="url(#hi-gloed)" />
      <path d="M40 182h240" stroke="#DDD6C6" strokeWidth="2" strokeLinecap="round" />
      {/* huis */}
      <path d="M104 92 160 44l56 48v78a8 8 0 0 1-8 8h-96a8 8 0 0 1-8-8Z" fill="#FFF3CC" />
      <path d="M104 96v74a8 8 0 0 0 8 8h96a8 8 0 0 0 8-8V96" stroke="url(#hi-goud)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M196 62V46h10v26" stroke="url(#hi-goud)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M88 104 160 42l72 62" stroke="url(#hi-goud)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      {/* tegelraster in het huis */}
      <g stroke="#F0AB00" strokeWidth="1.5">
        <rect x="122" y="104" width="40" height="40" rx="3" fill="#FFE699" />
        <path d="M135.3 104v40M148.6 104v40M122 117.3h40M122 130.6h40" />
      </g>
      <path d="M174 178v-30a10 10 0 0 1 20 0v30Z" fill="url(#hi-goud)" />
      {/* meetlint */}
      <g transform="translate(232 128)">
        <rect x="0" y="0" width="44" height="44" rx="12" fill="#FFF3CC" stroke="url(#hi-goud)" strokeWidth="4" />
        <circle cx="22" cy="22" r="7" stroke="url(#hi-goud)" strokeWidth="3" />
        <path d="M44 34h18v10H44" fill="#FFC41F" stroke="url(#hi-goud)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M50 34v4M55 34v6M60 34v4" stroke="#12263A" strokeWidth="1.5" />
      </g>
      {/* plattegrondvel: ruimte met muurdikte, deurzwaai, douchezone en duimstok-maatlijn */}
      <g transform="translate(30 110) rotate(-6)">
        <rect width="68" height="58" rx="5" fill="#FFFFFF" stroke="#DDD6C6" strokeWidth="2" />
        <rect x="12" y="8" width="44" height="5" rx="1" fill="#FFC41F" stroke="#12263A" strokeWidth="1" />
        <path d="M19 13v-2.5M26 13v-2.5M33 13v-2.5M40 13v-2.5M47 13v-2.5" stroke="#12263A" strokeWidth="0.8" />
        <path d="M44 22h10v13H44Z" fill="#FFE699" />
        <path d="M12 20h44v32H12Z" stroke="#12263A" strokeWidth="3.4" strokeLinejoin="round" />
        <path d="M20 52h11" stroke="#FFFFFF" strokeWidth="5" />
        <path d="M20 52V40.5A11.5 11.5 0 0 1 31.5 52" stroke="#8A98A6" strokeWidth="1.1" strokeDasharray="2.2 2" />
        <path d="M20 52V40.5" stroke="#12263A" strokeWidth="2" strokeLinecap="round" />
        <rect x="15" y="25" width="5" height="11" rx="1.5" fill="#EBE6DA" stroke="#3E566E" strokeWidth="0.9" />
      </g>
      {/* sterretjes */}
      <path d="M252 62l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#FFC41F" />
      <path d="M70 70l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2Z" fill="#FFD75E" />
    </svg>
  )
}
