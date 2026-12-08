// Landingspagina "badkamer offerte maken app" (SEO). Geen prijzen, geen reviews, geen verzonnen cijfers:
// de hoeveelheden in het rekenvoorbeeld komen uit de berekening van de app zelf (zie src/lib/voorbeeldMaten.test.ts).
export const BADKAMER_APP_PAD = 'badkamer-offerte-maken-app/'

const STAPPEN = [
  ['Start een project', 'Open maatklaar.nl, kies Nieuw project en dan Badkamer. Je hebt geen account nodig; je gegevens blijven standaard op je eigen apparaat.'],
  ['Meet de badkamer op', 'Vul lengte, breedte, hoogte en tegelhoogte in, voeg deuren, ramen en de douchezone toe, of spreek de maten in. Nog geen maten bij de hand? Tik op “Voorbeeldmaten invullen” en zie meteen de plattegrond en een prijsindicatie.'],
  ['Kies werkzaamheden en tegels', 'Vink aan wat je doet (sloop, leidingwerk, waterdicht maken, tegelwerk, sanitair) en kies het formaat van de wand- en vloertegels.'],
  ['Controleer de berekening', 'De app toont oppervlakken, materialen inclusief snijverlies en de uren per werkzaamheid. Pas je eigen inkoopprijzen en uurtarief aan en controleer de regels.'],
  ['Stuur de offerte', 'Verstuur de offerte als link of PDF, bijvoorbeeld via WhatsApp of e-mail. De klant opent de link op zijn telefoon en tekent digitaal.'],
]

export function badkamerAppPagina() {
  return {
    pad: BADKAMER_APP_PAD,
    titel: 'Badkamer offerte maken app: gratis, op je telefoon | Maatklaar',
    meta: 'Badkamer offerte maken met een app: opmeten, tegels en materialen laten uitrekenen en de offerte laten tekenen op de telefoon van je klant. Gratis voor aannemers.',
    h1: 'Badkamer offerte maken met een app',
    kruimel: [['Badkamer offerte maken app']],
    inhoud: `<p class="lead"><strong>Een badkamer offerte maken met een app</strong> betekent: bij de klant opmeten, materialen en uren laten uitrekenen en de offerte meteen versturen, in plaats van 's avonds alles over te typen. Maatklaar is een gratis offerte-app voor aannemers, tegelzetters en installateurs die dat op je telefoon doet, van plattegrond en tegelberekening tot een offerte waar je klant digitaal voor tekent.</p>
<p><a class="cta" href="@/#/demo">Bekijk de demo</a><a class="cta licht" href="@/#/nieuw">Start je eerste project – gratis</a></p>
<h2>Waarom een app voor je badkamer offerte?</h2>
<ul>
<li><strong>Eén keer opmeten, niet overtypen.</strong> De maten gaan direct naar de plattegrond en de berekening.</li>
<li><strong>Minder vergeten posten.</strong> Kleine posten zoals waterdichting, kit, hoekprofielen en de afvoer van puin zitten in de berekening.</li>
<li><strong>Jouw tarieven.</strong> Je rekent met je eigen inkoopprijzen en je eigen uurtarief.</li>
<li><strong>Duidelijk voor de klant.</strong> Een plattegrond en een overzicht per onderdeel, en een link waarmee de klant op zijn telefoon tekent.</li>
</ul>
<h2>Zo maak je een badkamer offerte met Maatklaar</h2>
<ol id="stappen">
${STAPPEN.map(([k, t]) => `<li><strong>${k}.</strong> ${t}</li>`).join('\n')}
</ol>
<h2>Rekenvoorbeeld: een badkamer van 2,4 × 1,8 meter</h2>
<p>Dit rekent de app uit voor een voorbeeldbadkamer met een plafondhoogte van 2,6 m, tegels tot het plafond, één deur van 0,83 × 2,11 m en één raam van 0,6 × 0,8 m, wandtegels van 30 × 60 cm, vloertegels van 60 × 60 cm en 10% snijverlies:</p>
<ul>
<li><strong>Vloer:</strong> 4,32 m², omtrek 8,4 m</li>
<li><strong>Wand (netto):</strong> 19,6 m² (21,8 m² minus 2,2 m² voor deur en raam)</li>
<li><strong>Waterdicht te maken</strong> (vloer en douchewand): 8,7 m²</li>
<li><strong>Wandtegels:</strong> 15 dozen van 1,44 m²</li>
<li><strong>Vloertegels:</strong> 4 dozen van 1,44 m²</li>
<li><strong>Tegellijm:</strong> 5 zakken van 25 kg, <strong>voegmiddel:</strong> 1 zak van 5 kg, <strong>kit:</strong> 4 kokers</li>
</ul>
<p>Het is een rekenvoorbeeld met instelbare uitgangspunten. Jouw badkamer, je tegels en je werkwijze bepalen de echte hoeveelheden, en de prijzen rekent de app met jouw eigen inkoopprijzen en uurtarief. Controleer de berekening altijd voordat je de offerte verstuurt.</p>
<p><a class="cta" href="@/#/nieuw">Probeer het met je eigen badkamer</a></p>
<h2>Wat rekent de app voor je uit?</h2>
<ul>
<li>Vloer, wand, omtrek en het oppervlak dat waterdicht gemaakt moet worden, met aftrek van deuren en ramen</li>
<li>Tegels per wand en vloer, inclusief snijverlies, afgerond op hele dozen</li>
<li>Tegellijm, voegmiddel, kit, profielen en andere kleine materialen</li>
<li>Sloop en afvoer, leidingwerk, elektra en sanitair als werkzaamheden in je offerte</li>
<li>Arbeidsuren per werkzaamheid, met je eigen uurtarief, marge en onvoorzien</li>
</ul>
<h2>Wat hoort er in een badkamer offerte?</h2>
<p>Een goede badkamer offerte beschrijft per onderdeel wat je doet, met hoeveelheden, materialen, planning en wat niet is inbegrepen. Lees de checklist in <a href="@/badkamer-offerte-maken/">badkamer offerte maken: stap voor stap</a>, of kijk waar je op let bij <a href="@/waar-let-je-op-bij-een-offerte/">het beoordelen van een offerte</a>. Verandert er tijdens de klus iets? Leg het vast met een <a href="@/meerwerkbon-maken/">meerwerkbon</a>.</p>
<h2>Voor wie is dit?</h2>
<p>Voor vakmensen die badkamers, toiletten, keukens en vloeren renoveren en liever bij de klant een offerte maken dan 's avonds achter de laptop. Meer over de app lees je op <a href="@/gratis-offerte-app-badkamerrenovatie/">gratis offerte-app voor badkamerrenovatie</a> en <a href="@/offerte-badkamer-app/">badkamer offerte maken in een paar minuten</a>.</p>
<h2>Gratis, zonder betaalgegevens</h2>
<p>Maatklaar is op dit moment gratis te gebruiken met alle functies. Je begint direct in je browser, zonder installatie en zonder betaalgegevens.</p>
<h2>Wat Maatklaar niet is</h2>
<p>Maatklaar is geen boekhoudpakket of uitgebreide planningssoftware, en de berekening is een indicatieve raming op basis van jouw maten en prijzen. Het is gemaakt om sneller van opmeten naar een getekend akkoord te gaan.</p>
<p><a class="cta" href="@/#/demo">Bekijk de demo</a><a class="cta licht" href="@/#/nieuw">Start je eerste project – gratis</a></p>`,
    faq: [
      ['Hoe maak ik een badkamer offerte met een app?', 'Je start een project in Maatklaar, meet de badkamer op, kiest de werkzaamheden en tegels, controleert de berekening van materialen en uren en stuurt de offerte als link of PDF naar je klant, die digitaal tekent.'],
      ['Is er een gratis app om een badkamer offerte te maken?', 'Ja. Maatklaar is op dit moment gratis te gebruiken voor badkamers, toiletten, keukens en vloeren. Je werkt in je browser, zonder installatie en zonder betaalgegevens.'],
      ['Kan ik de badkamer offerte op mijn telefoon maken?', 'Ja. Maatklaar werkt in de browser van je telefoon, tablet en computer. Je kunt de maten ook inspreken.'],
      ['Rekent de app tegels en materialen uit?', 'Ja. Op basis van je maten berekent de app het oppervlak van vloer en wanden, het aantal dozen tegels inclusief snijverlies, lijm, voeg en kit. Je past tegelformaat, snijverlies en prijzen zelf aan.'],
      ['Kan mijn klant de offerte digitaal tekenen?', 'Ja. Je stuurt een link, bijvoorbeeld via WhatsApp of e-mail. De klant opent die op zijn telefoon en tekent digitaal.'],
      ['Moet ik een account aanmaken?', 'Nee. Je kunt direct beginnen. Je gegevens blijven standaard op je eigen apparaat. Een gratis account is optioneel.'],
      ['Klopt de berekening altijd?', 'De berekening is een indicatieve raming op basis van je maten, uitgangspunten en prijzen. Controleer de regels en aannames voordat je de offerte verstuurt; de afspraak met je klant blijft jouw verantwoordelijkheid.'],
    ],
    links: [
      ['Lees ook', [
        ['badkamer-offerte-maken/', 'Badkamer offerte maken: stap voor stap'],
        ['offerte-badkamer-app/', 'Badkamer offerte maken in een paar minuten'],
        ['gratis-offerte-app-badkamerrenovatie/', 'Gratis offerte-app voor badkamerrenovatie'],
        ['tegelzetter-offerte/', 'Offerte voor tegelzetters'],
        ['gratis-offerte-app/', 'Gratis offerte-app voor aannemers'],
        ['toilet-renovatie-offerte/', 'Toilet renovatie offerte'],
        ['tegels-berekenen/', 'Tegels berekenen'],
        ['offerte-digitaal-ondertekenen/', 'Offerte digitaal ondertekenen'],
        ['maatklaar-vs-alternatieven/', 'Maatklaar vergeleken met andere offerte-apps'],
      ]],
      ['Per regio', [['offerte-maken/', 'Alle provincies en steden']]],
    ],
    /** extra structured data (schema.org), naast FAQPage en BreadcrumbList */
    ld: (url, site) => [
      {
        '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Maatklaar', url: site,
        applicationCategory: 'BusinessApplication', operatingSystem: 'Webbrowser (telefoon, tablet en computer)', inLanguage: 'nl-NL',
        description: 'Gratis offerte-app voor aannemers en vakmensen: opmeten, tegels en materialen berekenen en een offerte laten digitaal tekenen.',
        featureList: ['Badkamer opmeten met plattegrond', 'Tegels, lijm, voeg en kit berekenen', 'Eigen prijzen en uurtarief', 'Offerte als link of PDF', 'Digitaal tekenen door de klant'],
      },
      {
        '@context': 'https://schema.org', '@type': 'HowTo', name: 'Een badkamer offerte maken met Maatklaar', inLanguage: 'nl-NL',
        step: STAPPEN.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text })),
      },
      {
        '@context': 'https://schema.org', '@type': 'WebPage', name: 'Badkamer offerte maken met een app', url, inLanguage: 'nl-NL',
        isPartOf: { '@type': 'WebSite', name: 'Maatklaar', url: site }, about: { '@type': 'SoftwareApplication', name: 'Maatklaar' }, datePublished: '2026-12-04',
      },
    ],
  }
}
