// Vakpagina "Badkamer offerte maken" (SEO + testersaanbod), goedgekeurd door Marius op 17 december 2026.
// Vervangt de eerdere gids op dezelfde URL, zodat bestaande interne links en de sitemap kloppen.
// Geen KvK/contactgegevens, geen Maatklaar-prijzen, geen aantallen of reviews, geen "tekent meteen".
// Het WhatsApp-nummer staat nergens leesbaar in de HTML: de delen worden pas bij het laden
// samengevoegd, net als in de app (src/lib/feedback.ts).
export const VAKPAGINA_BADKAMER_PAD = 'badkamer-offerte-maken/'

import { contactKlikScript } from './contactklik.mjs'

const WA_SCRIPT = `<script>(function(){var d=['4790','1204','613'].join('').split('').reverse().join('');document.querySelectorAll('[data-wa]').forEach(function(a){a.href='https://wa.me/'+d+'?text='+encodeURIComponent(a.getAttribute('data-wa'))})})()</script>`

export function vakpaginaBadkamer() {
  return {
    pad: VAKPAGINA_BADKAMER_PAD,
    titel: 'Badkamer offerte maken | Maatklaar',
    meta: 'Badkamer offerte maken bij de klant: meet op, teken de plattegrond, laat hem in 3D zien en verstuur een offerte met je eigen prijzen. Gratis te testen, zonder account.',
    h1: 'Badkamer offerte maken',
    kruimel: [['Badkamer offerte maken']],
    vakpagina: true,
    kopKnop: ['Gratis testen', '#/nieuw'],
    voorH1: '<p class="eyebrow">VOOR BADKAMERINSTALLATEURS EN TEGELZETTERS</p>',
    inhoud: `<p class="lead">Meet de badkamer op bij je klant, teken de plattegrond, laat hem in 3D zien en verstuur een offerte met je eigen prijzen.</p>
<p class="merkzin">Offerte klaar voor je wegrijdt.</p>
<p class="hero-knoppen"><a class="cta groot" href="@/#/nieuw">Maak gratis je eerste offerte</a><a class="cta licht groot" href="#tester">Word tester</a></p>
<p class="klein">Gratis te testen · geen account nodig · geen betaalgegevens</p>
<figure class="scherm"><img src="@/foto/badkamer-impressie-1000.webp" srcset="@/foto/badkamer-impressie-640.webp 640w, @/foto/badkamer-impressie-1000.webp 1000w" sizes="(max-width: 760px) 100vw, 720px" alt="Impressie van een nieuwe badkamer met inloopdouche, groene tegels en eiken badmeubel" width="1000" height="750" loading="eager" decoding="async"><figcaption>Zo kan je klant de nieuwe badkamer al zien, nog vóór je begint. Beeld: AI-impressie; de plattegrond en maten blijven leidend.</figcaption></figure>
<figure class="scherm"><img src="@/zo-ziet-maatklaar-eruit/img/2-ontwerp.webp" alt="Plattegrond van een badkamer van 2,4 bij 1,8 meter in Maatklaar" width="585" height="1266" loading="eager" decoding="async"><figcaption>Plattegrond uit Maatklaar: badkamer 2,4 × 1,8 m (voorbeeld).</figcaption></figure>
<p class="chips"><span>Eigen prijzen</span><span>Tekenen via WhatsApp</span><span>Meerwerk vastleggen</span></p>
<h2>Zo maak je de offerte</h2>
<ol class="stappen">
<li><strong>Meten bij de klant</strong><span>Maten, sanitair en tegelwerk leg je direct vast op je telefoon. Geen kladblok dat kwijtraakt, geen offerte typen om 22:00 uur.</span></li>
<li><strong>Plattegrond en 3D</strong><span>Van de maten maakt Maatklaar een 2D-plattegrond en een 3D-beeld met tegel- en kraankleuren. Je klant ziet hoe het wordt, voordat je begint.</span></li>
<li><strong>Offerte met je eigen prijzen</strong><span>Materialen en arbeid per regel, totaal inclusief btw. Je klant tekent via WhatsApp, wanneer het hem uitkomt.</span></li>
</ol>
<figure class="scherm"><img src="@/zo-ziet-maatklaar-eruit/img/3-3d.webp" alt="3D-beeld van de badkamer in Maatklaar" width="585" height="1266" loading="lazy" decoding="async"><figcaption>Het 3D-beeld van Maatklaar, met tegel- en kraankleuren.</figcaption></figure>
<section class="voorbeeld" aria-labelledby="voorbeeld-titel">
<p class="eyebrow">VOORBEELD-OFFERTE</p>
<h2 id="voorbeeld-titel">Dit is wat je klant ontvangt</h2>
<p>Een fictief voorbeeld: badkamerrenovatie van 2,4 × 1,8 meter, doorgerekend met voorbeeldprijzen. Bij jouw offerte staan je eigen logo, bedrijfsnaam en prijzen erop.</p>
<div class="document">
<span class="label-fictief">FICTIEF VOORBEELD</span>
<p class="doc-bedrijf">Voorbeeld Bouw &amp; Renovatie</p>
<p class="doc-sub">Werkweg 10, 1234 AB Voorbeeldstad</p>
<p class="doc-nummer">Offerte · Nummer DEMO-001</p>
<div class="doc-kolommen"><div><p class="eyebrow">OPDRACHTGEVER</p><p><strong>Fam. De Boer (fictief)</strong><br>Voorbeeldstraat 1, Voorbeeldstad</p></div><div><p class="eyebrow">PROJECT</p><p><strong>Renovatie badkamer</strong><br>Badkamer · 2,4 × 1,8 × 2,6 m</p></div></div>
<h3>Oppervlakken</h3>
<p class="vlakken"><span>WANDTEGELS<strong>19,61 m²</strong></span><span>VLOER<strong>4,32 m²</strong></span><span>WATERDICHT<strong>8,73 m²</strong></span><span>OMTREK<strong>8,4 m</strong></span></p>
<h3>Materialen (eerste regels)</h3>
<table class="regels"><tbody>
<tr><td>Big bag voor puin</td><td>€ 23,98</td></tr>
<tr><td>Stortkosten bouw- en sloopafval</td><td>€ 170,00</td></tr>
<tr><td>Afdekfolie PE 4 × 5 m</td><td>€ 13,00</td></tr>
<tr><td>Stucloper / vloerbeschermer</td><td>€ 24,95</td></tr>
<tr><td>Subtotaal materialen</td><td><strong>€ 5.243,37</strong></td></tr>
<tr><td>Arbeid: 74 uur × € 72,50</td><td><strong>€ 5.365,00</strong></td></tr>
<tr><td>Onvoorzien (5%)</td><td><strong>€ 530,42</strong></td></tr>
</tbody></table>
<p class="totaal"><span>TOTAAL INDICATIEF<br>Materialen + arbeid · incl. btw</span><strong>€ 11.138,79</strong></p>
<p class="klein">Waarvan 21% btw: grondslag € 9.205,61 · btw € 1.933,18</p>
</div>
<p class="klein">+ plattegrond als bijlage in het document</p>
</section>
<h2>Eerlijk over de prijzen in het voorbeeld</h2>
<p>De voorbeeldprijzen zijn fictieve startpunten. Vervang ze door je eigen uurtarief, marge en materiaalprijzen. Dan rekent Maatklaar met jouw cijfers, niet met verzonnen marktprijzen.</p>
<section class="tester" id="tester" aria-labelledby="tester-titel">
<h2 id="tester-titel">Word tester</h2>
<p>Probeer Maatklaar gratis met een echte of oude badkamerklus. Ik help je persoonlijk op weg met je eerste offerte en je eigen prijzen.</p>
<ol>
<li>Probeer het direct, zonder account.</li>
<li>Maak je eerste offerte met een echte of oude klus.</li>
<li>Zeg eerlijk wat beter kan.</li>
</ol>
<blockquote>“Maatklaar is nu gratis te testen. Geen account nodig en geen betaalgegevens.”</blockquote>
<p class="hero-knoppen"><a class="cta groot" href="https://wa.me/" target="_blank" rel="noopener" data-wa="Hoi Marius, ik wil Maatklaar graag gratis testen. Kun je me persoonlijk op weg helpen met mijn eerste offerte en mijn eigen prijzen?">Ik wil tester worden</a><a class="cta donker groot" href="https://wa.me/" target="_blank" rel="noopener" data-wa="Hoi Marius, ik heb een vraag over Maatklaar.">Stel je vraag via WhatsApp</a></p>
<p class="hero-knoppen"><a class="cta licht groot" href="tel:+31640210974">Bel Maatklaar · 06 40210974</a></p>
<p class="klein licht">Je opent direct een WhatsApp-gesprek. Bellen kan ma t/m vr 17.00–20.00 · overdag aan het werk? WhatsApp of laat een bericht achter, je wordt dezelfde avond teruggebeld.</p>
</section>
<p>Lees ook: <a href="@/badkamer-offerte-maken-app/">badkamer offerte maken met een app</a>, <a href="@/offerte-badkamer-app/">badkamer offerte maken in een paar minuten</a> en de <a href="@/gratis-offerte-app/">gratis offerte-app voor aannemers</a>.</p>
${WA_SCRIPT}
${contactKlikScript('vakpagina')}`,
    faq: [
      ['Moet ik een account aanmaken?', 'Nee. Je kunt direct een badkamer inmeten en een offerte maken. Een account is alleen handig als je op meerdere apparaten wilt werken.'],
      ['Rekent Maatklaar met mijn eigen prijzen?', 'Ja. De voorbeeldprijzen zijn fictieve startpunten. Zet je eigen uurtarief, marge en materiaalprijzen erin en elke offerte rekent met jouw cijfers.'],
      ['Hoe tekent mijn klant de offerte?', 'Je klant ontvangt de offerte via WhatsApp en tekent wanneer het hem uitkomt. Geen account en geen gedoe voor je klant.'],
      ['Wat als er meerwerk bij komt?', 'Leg het meerwerk vast in Maatklaar en laat je klant eerst akkoord geven. Zo staat zwart op wit wat is afgesproken, voordat je begint.'],
      ['Is Maatklaar echt gratis?', 'Nu wel: Maatklaar is gratis te testen. Geen account nodig en geen betaalgegevens.'],
    ],
    links: [
      ['Lees ook', [
        ['badkamer-offerte-maken-app/', 'Badkamer offerte maken met een app'],
        ['offerte-badkamer-app/', 'Badkamer offerte maken in een paar minuten'],
        ['gratis-offerte-app-badkamerrenovatie/', 'Gratis offerte-app voor badkamerrenovatie'],
        ['tegelzetter-offerte/', 'Offerte voor tegelzetters'],
        ['gratis-offerte-app/', 'Gratis offerte-app voor aannemers'],
        ['inmeetsoftware/', 'Inmeetsoftware voor aannemers en installateurs'],
      ]],
      ['Per regio', [['offerte-maken/', 'Alle provincies en steden']]],
    ],
    ld: (url, site) => [
      {
        '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Maatklaar', url: site,
        applicationCategory: 'BusinessApplication', operatingSystem: 'Webbrowser (telefoon, tablet en computer)', inLanguage: 'nl-NL',
        description: 'Gratis offerte-app voor badkamerinstallateurs en tegelzetters: opmeten bij de klant, plattegrond en 3D, offerte met eigen prijzen en tekenen via WhatsApp.',
        featureList: ['Badkamer opmeten met plattegrond', '3D-beeld met tegel- en kraankleuren', 'Eigen prijzen en uurtarief', 'Tekenen via WhatsApp', 'Meerwerk vastleggen'],
      },
      {
        '@context': 'https://schema.org', '@type': 'WebPage', name: 'Badkamer offerte maken', url, inLanguage: 'nl-NL',
        isPartOf: { '@type': 'WebSite', name: 'Maatklaar', url: site }, about: { '@type': 'SoftwareApplication', name: 'Maatklaar' },
      },
    ],
  }
}
