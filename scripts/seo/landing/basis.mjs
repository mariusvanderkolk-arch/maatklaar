// Gedeelde bouwsteen voor de zoekintentie-landingspagina's (SEO). Geen prijzen, geen reviews, geen verzonnen cijfers:
// rekenvoorbeelden komen uit de berekening van de app zelf (zie scripts/seo/landing/landing.test.ts).
export const DATUM = '2026-12-08'

export const knoppen = (tekst = 'Probeer gratis zonder account') =>
  `<p><a class="cta" href="@/#/nieuw">${tekst}</a><a class="cta licht" href="@/#/demo">Bekijk de demo</a></p>`

export const lijst = (items) => `<ul>\n${items.map((i) => `<li>${i}</li>`).join('\n')}\n</ul>`

/**
 * Maakt een SEO-pagina in het formaat van seoPaginas().
 * @param {object} o
 * @param {string} o.pad  bv. 'schilderwerk-offerte-maken/'
 * @param {string} o.kort korte naam voor kruimelpad en linklijsten
 * @param {string} o.hoofdwoord zoekterm waar de pagina op mikt (komt in titel, meta en h1)
 * @param {string[]} o.stappen  [naam, tekst] paren voor HowTo
 */
export function landing({ pad, kort, titel, meta, h1, lead, inhoud, stappenNaam, stappen, functies, faq, links }) {
  return {
    pad,
    kort,
    titel,
    meta,
    h1,
    kruimel: [[kort]],
    inhoud: `<p class="lead">${lead}</p>\n${knoppen()}\n${inhoud(stappen)}\n${knoppen()}`,
    faq,
    links,
    ld: (url, site) => [
      {
        '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Maatklaar', url: site,
        applicationCategory: 'BusinessApplication', operatingSystem: 'Webbrowser (telefoon, tablet en computer)', inLanguage: 'nl-NL',
        description: 'Gratis offerte-app voor aannemers en vakmensen: opmeten, materialen berekenen en een offerte laten digitaal tekenen.',
        featureList: functies,
      },
      {
        '@context': 'https://schema.org', '@type': 'HowTo', name: stappenNaam, inLanguage: 'nl-NL',
        step: stappen.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text })),
      },
      {
        '@context': 'https://schema.org', '@type': 'WebPage', name: h1, url, inLanguage: 'nl-NL',
        isPartOf: { '@type': 'WebSite', name: 'Maatklaar', url: site }, about: { '@type': 'SoftwareApplication', name: 'Maatklaar' }, datePublished: DATUM,
      },
    ],
  }
}

export const stappenLijst = (stappen) => `<ol id="stappen">\n${stappen.map(([k, t]) => `<li><strong>${k}.</strong> ${t}</li>`).join('\n')}\n</ol>`
