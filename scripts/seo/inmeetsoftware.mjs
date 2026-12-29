// Concept-vakpagina "Inmeetsoftware voor aannemers en installateurs" (SEO + Founding Tester),
// gebouwd 26 december 2026 ter goedkeuring door Marius. NIET live zonder zijn akkoord op screenshot.
// Geen KvK/contactgegevens, geen Maatklaar-prijzen, geen aantallen of reviews, geen "tekent meteen".
// Het WhatsApp-nummer staat nergens leesbaar in de HTML: de delen worden pas bij het laden
// samengevoegd, net als in de app (src/lib/feedback.ts) en op de badkamer-vakpagina.
export const INMEETSOFTWARE_PAD = 'inmeetsoftware/'

import { contactKlikScript } from './contactklik.mjs'

const WA_SCRIPT = `<script>(function(){var d=['4790','1204','613'].join('').split('').reverse().join('');document.querySelectorAll('[data-wa]').forEach(function(a){a.href='https://wa.me/'+d+'?text='+encodeURIComponent(a.getAttribute('data-wa'))})})()</script>`

export function inmeetsoftwarePagina() {
  return {
    pad: INMEETSOFTWARE_PAD,
    titel: 'Inmeetsoftware voor aannemers en installateurs | Maatklaar',
    meta: 'Inmeetsoftware voor aannemers en installateurs: meet in bij de klant, teken de plattegrond, laat het in 3D zien en verstuur een offerte met je eigen prijzen. Gratis te testen, zonder account.',
    h1: 'Inmeetsoftware voor aannemers en installateurs',
    kruimel: [['Inmeetsoftware']],
    vakpagina: true,
    kopKnop: ['Gratis testen', '#/nieuw'],
    voorH1: '<p class="eyebrow">INMETEN BIJ DE KLANT, OFFERTE KLAAR VOOR JE WEGRIJDT</p>',
    inhoud: `<p class="lead">Maatklaar is inmeetsoftware waarmee je bij de klant inmeet en meteen doorwerkt: plattegrond, 3D-beeld, offerte met je eigen prijzen en tekenen via WhatsApp. Eén keten, op je telefoon.</p>
<p class="merkzin">Offerte klaar voor je wegrijdt.</p>
<p class="hero-knoppen"><a class="cta groot" href="@/#/nieuw">Maak gratis je eerste offerte</a><a class="cta licht groot" href="#tester">Word Founding Tester</a></p>
<p class="klein">Gratis te testen · geen account nodig · geen betaalgegevens</p>
<figure class="scherm"><img src="@/zo-ziet-maatklaar-eruit/img/1-opmeten.webp" alt="Inmeten van een ruimte in Maatklaar op de telefoon" width="585" height="1266" loading="eager" decoding="async"><figcaption>Inmeten bij de klant: maten direct vastleggen in Maatklaar, geen kladblok dat kwijtraakt.</figcaption></figure>
<p class="chips"><span>Eigen prijzen</span><span>Plattegrond en 3D</span><span>Tekenen via WhatsApp</span><span>Meerwerk en factuur</span></p>
<h2>Van inmeten tot factuur, in één keten</h2>
<ol class="stappen">
<li><strong>Inmeten bij de klant</strong><span>Maten, sanitair, tegelwerk en aansluitpunten leg je direct vast op je telefoon, ook door maten in te spreken. Geen offerte typen om 22:00 uur.</span></li>
<li><strong>Plattegrond</strong><span>Van de ingemeten maten maakt Maatklaar een 2D-plattegrond. Zo klopt de indeling voordat je iets bestelt of belooft.</span></li>
<li><strong>3D met kleuren</strong><span>Je klant ziet de ruimte in 3D, met tegel-, kraan- en wandkleuren. Twijfel over de indeling los je aan tafel op, niet achteraf.</span></li>
<li><strong>Offerte met je eigen prijzen</strong><span>Materialen en arbeid per regel, uitgerekend met jouw uurtarief, marge en materiaalprijzen. Totaal inclusief btw, met plattegrond als bijlage.</span></li>
<li><strong>Klant tekent via WhatsApp</strong><span>Je klant ontvangt de offerte via WhatsApp en tekent wanneer het hem uitkomt. Geen account en geen gedoe voor je klant.</span></li>
<li><strong>Meerwerk vastleggen</strong><span>Komt er werk bij, dan leg je het vast op een meerwerkbon en laat je je klant eerst akkoord geven. Zwart op wit, voordat je begint.</span></li>
<li><strong>Factuur</strong><span>Vanuit de getekende offerte maak je de factuur, met getekend meerwerk als extra regels. Niks opnieuw overtypen.</span></li>
</ol>
<figure class="scherm"><img src="@/zo-ziet-maatklaar-eruit/img/2-ontwerp.webp" alt="Plattegrond van een badkamer van 2,4 bij 1,8 meter in Maatklaar" width="585" height="1266" loading="lazy" decoding="async"><figcaption>De plattegrond uit Maatklaar: badkamer 2,4 × 1,8 m (voorbeeld).</figcaption></figure>
<figure class="scherm"><img src="@/zo-ziet-maatklaar-eruit/img/3-3d.webp" alt="3D-beeld van de badkamer in Maatklaar met tegel- en kraankleuren" width="585" height="1266" loading="lazy" decoding="async"><figcaption>Het 3D-beeld van Maatklaar, met tegel- en kraankleuren.</figcaption></figure>
<h2>Eerlijk: papier en Excel kunnen ook</h2>
<p>Met een kladblok en Excel kom je een heel eind, en dat kost niks. Het verschil zit in de avonden: maten overtypen, formules controleren, een offerte in Word opmaken en wachten op akkoord per mail. Eén verkeerd overgetypte maat en je rekent jezelf tekort.</p>
<p>Maatklaar haalt dat overtypen eruit. Wat je bij de klant inmeet, is dezelfde maat waarmee de plattegrond, het 3D-beeld en de offerte worden uitgerekend. Je eigen prijzen blijven van jou: de voorbeeldprijzen in de app zijn fictieve startpunten die je vervangt door je eigen uurtarief, marge en materiaalprijzen.</p>
<p>Wat Maatklaar niet is: geen boekhoudpakket, geen planning voor een heel bedrijf en geen vervanging van je vakmanschap. Het is inmeetsoftware voor de keten van inmeten tot getekende offerte, meerwerk en factuur.</p>
<section class="tester" id="tester" aria-labelledby="tester-titel">
<h2 id="tester-titel">Word Founding Tester</h2>
<p>De eerste 10 vakmensen die Maatklaar echt gaan gebruiken, worden Founding Tester. Je krijgt gratis persoonlijke setup, we zetten je eerste offerte samen klaar, en als Maatklaar later betaald wordt, houd jij levenslang het laagste tarief.</p>
<ol>
<li>Gratis persoonlijke setup: je eigen prijzen erin, bedrijfsgegevens goed, eerste project aangemaakt.</li>
<li>Je eerste offerte zetten we samen klaar, met een echte of oude klus.</li>
<li>Directe lijn: bellen of appen kan ma t/m vr 17.00–20.00, dezelfde avond reactie.</li>
</ol>
<p>Wat ik terugvraag: maak minimaal 3 echte offertes in de testperiode en zeg eerlijk wat beter kan. Bevalt het, dan vraag ik je om een korte review met je naam en bedrijfsnaam, alleen met jouw toestemming.</p>
<blockquote>“Maatklaar is nu gratis te testen. Geen account nodig en geen betaalgegevens.”</blockquote>
<p class="hero-knoppen"><a class="cta groot" href="https://wa.me/" target="_blank" rel="noopener" data-wa="Hoi Marius, ik wil Founding Tester worden van Maatklaar. Kun je me persoonlijk op weg helpen met de setup en mijn eerste offerte?">Ik wil Founding Tester worden</a><a class="cta donker groot" href="https://wa.me/" target="_blank" rel="noopener" data-wa="Hoi Marius, ik heb een vraag over de inmeetsoftware van Maatklaar.">Stel je vraag via WhatsApp</a></p>
<p class="hero-knoppen"><a class="cta licht groot" href="tel:+31640210974">Bel Maatklaar · 06 40210974</a></p>
<p class="klein licht">Je opent direct een WhatsApp-gesprek. Bellen kan ma t/m vr 17.00–20.00 · overdag aan het werk? WhatsApp of laat een bericht achter, je wordt dezelfde avond teruggebeld.</p>
</section>
<p>Lees ook: <a href="@/badkamer-offerte-maken/">badkamer offerte maken</a>, de <a href="@/gratis-offerte-app/">gratis offerte-app voor aannemers</a> en <a href="@/">alles over Maatklaar op de homepage</a>.</p>
${WA_SCRIPT}
${contactKlikScript('inmeetsoftware')}`,
    faq: [
      ['Wat is inmeetsoftware precies?', 'Inmeetsoftware legt de maten van een ruimte digitaal vast en rekent daarmee verder. Bij Maatklaar wordt van de ingemeten maten een plattegrond en 3D-beeld gemaakt, en daarna een offerte met je eigen prijzen die je klant via WhatsApp tekent.'],
      ['Moet ik een account aanmaken?', 'Nee. Je kunt direct inmeten en een offerte maken, zonder account en zonder betaalgegevens. Een account is alleen handig als je op meerdere apparaten wilt werken.'],
      ['Is Maatklaar echt gratis?', 'Nu wel: Maatklaar is gratis te testen. Geen account nodig en geen betaalgegevens.'],
      ['Hoeveel werk is het om te starten?', 'Dag 1 ga je even zitten om je eigen prijzen, uurtarief en marge in te voeren. Daarna is het klaar en rekent elke offerte met jouw cijfers. Als Founding Tester doen we die setup gratis samen.'],
      ['Rekent Maatklaar met mijn eigen prijzen?', 'Ja. De voorbeeldprijzen in de app zijn fictieve startpunten. Zet je eigen uurtarief, marge en materiaalprijzen erin en elke offerte rekent met jouw cijfers, niet met verzonnen marktprijzen.'],
      ['Hoe tekent mijn klant de offerte?', 'Je klant ontvangt de offerte via WhatsApp en tekent wanneer het hem uitkomt. Geen account en geen gedoe voor je klant.'],
      ['Kan ik meerwerk en de factuur ook in Maatklaar doen?', 'Ja. Meerwerk leg je vast op een meerwerkbon die je klant eerst tekent, en vanuit de getekende offerte maak je de factuur, met getekend meerwerk als extra regels.'],
    ],
    links: [
      ['Lees ook', [
        ['badkamer-offerte-maken/', 'Badkamer offerte maken'],
        ['gratis-offerte-app/', 'Gratis offerte-app voor aannemers'],
        ['offerte-badkamer-app/', 'Badkamer offerte maken in een paar minuten'],
        ['tegelzetter-offerte/', 'Offerte voor tegelzetters'],
        ['gratis-offerte-app-meerwerk/', 'Gratis meerwerkbon-app'],
      ]],
      ['Per regio', [['offerte-maken/', 'Alle provincies en steden']]],
    ],
    ld: (url, site) => [
      {
        '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Maatklaar', url: site,
        applicationCategory: 'BusinessApplication', operatingSystem: 'Webbrowser (telefoon, tablet en computer)', inLanguage: 'nl-NL',
        description: 'Inmeetsoftware voor aannemers en installateurs: inmeten bij de klant, plattegrond en 3D met kleuren, offerte met eigen prijzen, tekenen via WhatsApp, meerwerk en factuur.',
        featureList: ['Inmeten bij de klant', '2D-plattegrond', '3D-beeld met tegel-, kraan- en wandkleuren', 'Offerte met eigen prijzen', 'Tekenen via WhatsApp', 'Meerwerk vastleggen', 'Factuur vanuit de offerte'],
      },
      {
        '@context': 'https://schema.org', '@type': 'WebPage', name: 'Inmeetsoftware voor aannemers en installateurs', url, inLanguage: 'nl-NL',
        isPartOf: { '@type': 'WebSite', name: 'Maatklaar', url: site }, about: { '@type': 'SoftwareApplication', name: 'Maatklaar' },
      },
    ],
  }
}
