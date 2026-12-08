import { landing, lijst, stappenLijst } from './basis.mjs'

const STAPPEN = [
  ['Vul je bedrijfsprofiel één keer in', 'Zet je bedrijfsnaam, logo, KvK-nummer, btw-nummer en IBAN in de instellingen. Ze staan daarna op elke offerte, samen met een offertenummer en een geldigheidsdatum.'],
  ['Meet op en kies de werkzaamheden', 'Start een project voor de klus, vul de maten in en vink de werkzaamheden aan. De app zet de omschrijvingen en hoeveelheden voor je klaar.'],
  ['Controleer materialen en uren', 'Pas je eigen inkoopprijzen en uurtarief aan, stel onvoorzien in en lees de regels na.'],
  ['Schrijf de aannames en wat niet is inbegrepen', 'Gebruik de standaardtekst als basis en pas hem aan op de klus. Zet er ook de betaaltermijn en de geldigheid bij.'],
  ['Verstuur en laat tekenen', 'Stuur de offerte als link of PDF. De klant leest hem op zijn telefoon en tekent digitaal.'],
]

export const voorbeeldPagina = () => landing({
  pad: 'offerte-voorbeeld-aannemer/',
  kort: 'Offerte voorbeeld aannemer',
  titel: 'Offerte voorbeeld aannemer: wat moet erin staan? | Maatklaar',
  meta: 'Offerte voorbeeld voor aannemers en klusbedrijven: de onderdelen van een goede offerte, voorbeeldtekst voor aannames en een gratis app in plaats van een template.',
  h1: 'Offerte voorbeeld voor aannemers: wat moet erin staan?',
  stappenNaam: 'Een professionele aannemersofferte opbouwen met Maatklaar',
  stappen: STAPPEN,
  functies: ['Bedrijfsprofiel met logo, KvK, btw en IBAN', 'Offertenummer en geldigheidsdatum', 'Aannames en niet inbegrepen', 'Materialen en uren per onderdeel', 'Offerte als link of PDF', 'Digitaal tekenen door de klant'],
  lead: '<strong>Een offerte voorbeeld voor een aannemer</strong> laat zien welke onderdelen een offerte nodig heeft om duidelijk, compleet en verdedigbaar te zijn. Veel vakmensen beginnen met een Word- of Excel-template, tot ze er een keer een post in vergeten of een som niet klopt. Hieronder staat hoe een goede aannemersofferte is opgebouwd, met voorbeeldtekst die je kunt overnemen, en hoe je met Maatklaar, een gratis app, in plaats van een template een offerte opbouwt die uit je maten volgt.',
  inhoud: (stappen) => `<h2>De onderdelen van een goede offerte</h2>
<p>Of je nu een badkamer, een keuken of een aanbouw offreert, de opbouw van de offerte is vrijwel altijd dezelfde. Van boven naar beneden:</p>
${lijst([
    '<strong>Wie biedt aan.</strong> Je bedrijfsnaam, contactgegevens, KvK-nummer en btw-nummer, eventueel je IBAN en je logo.',
    '<strong>Voor wie en waarvoor.</strong> De naam en het adres van de klant, het adres van de klus en een korte omschrijving van het project.',
    '<strong>Kenmerken van de offerte.</strong> Een uniek offertenummer, de datum en hoe lang de offerte geldig is.',
    '<strong>Wat je gaat doen.</strong> De werkzaamheden per onderdeel, in de volgorde waarin de klus verloopt.',
    '<strong>Hoeveel en hoe.</strong> Oppervlakken en hoeveelheden, zodat de klant ziet waar het bedrag op rust.',
    '<strong>Materialen en arbeid.</strong> Aparte regels voor materiaal en uren, met je uurtarief.',
    '<strong>Onvoorzien en btw.</strong> Een stelpost als je die rekent, het btw-tarief en het totaal.',
    '<strong>Aannames en wat niet is inbegrepen.</strong> Het blok dat de meeste discussie voorkomt.',
    '<strong>Betaling en geldigheid.</strong> De betaaltermijn en tot wanneer de prijs staat.',
    '<strong>Akkoord.</strong> Een plek waar de klant naam en handtekening zet.',
  ])}
<h2>Voorbeeldtekst voor aannames en niet inbegrepen</h2>
<p>Dit blok wordt het vaakst vergeten, en juist daar ontstaan misverstanden. Maatklaar zet deze standaardtekst op de offerte, die je per klus aanpast:</p>
<div class="blok">
<ul>
<li>De werkplek is goed bereikbaar; materiaal kan zonder kraan of lift naar binnen.</li>
<li>Parkeren is mogelijk dicht bij de woning, zonder parkeerkosten voor ons.</li>
<li>Sanitair, meubels en accessoires die de klant zelf koopt, levert de klant op tijd aan.</li>
<li>Verborgen gebreken (bijv. achter tegels, onder de vloer of in leidingen) zijn niet inbegrepen; herstel gaat in overleg als meerwerk.</li>
<li>Niet inbegrepen: schilderwerk, elektra- of loodgieterswerk buiten de genoemde werkzaamheden, en afvoer van asbesthoudend materiaal.</li>
</ul>
</div>
<p>Gebruik de zinnen als uitgangspunt en maak ze concreet: noem de verdieping, de toegankelijkheid van het trappenhuis of het type ondergrond als dat voor je prijs uitmaakt.</p>
<h2>Een voorbeeld van de opbouw per onderdeel</h2>
<p>Zo kun je de werkzaamheden voor een toilet of kleine badkamer beschrijven, zonder bedragen. Je ziet dat elke regel zegt wat je doet en wat de klant daarvan krijgt:</p>
<div class="blok">
<ol>
<li><strong>Sloopwerk en afvoer.</strong> Oude tegels, toilet en fontein verwijderen en het puin afvoeren.</li>
<li><strong>Voorzetwand.</strong> Een voorzetwand met vochtwerend gips plaatsen voor het inbouwreservoir.</li>
<li><strong>Wandtegels.</strong> Wanden tegelen tot 1,2 m hoogte, inclusief lijm, voeg en afwerkprofielen.</li>
<li><strong>Vloertegels.</strong> Vloer egaliseren en tegelen, inclusief lijm en voeg.</li>
<li><strong>Sanitair.</strong> Hangtoilet en fonteintje monteren en aansluiten.</li>
<li><strong>Afwerking.</strong> Kitwerk en accessoires plaatsen en de ruimte opgeruimd opleveren.</li>
</ol>
</div>
<h2>Waarom een app beter werkt dan een template</h2>
<p>Een template is een leeg formulier: jij moet de hoeveelheden uitrekenen, de tegels afronden op dozen en de regels bijhouden. Een foutje in een formule merk je pas als de klus loopt. Met een app die vanuit de maten werkt, volgen de hoeveelheden uit de plattegrond en rekent de berekening mee als je een maat wijzigt. Maatklaar toont bij elke regel de onderbouwing, houdt rekening met snijverlies en afronding op verpakkingen, en waarschuwt als er posten ontbreken die bij dit type klus vaak horen, zoals sloop, afvoer, kitwerk of ventilatie. Jouw eigen prijzen en uurtarief blijven altijd leidend.</p>
<h2>Zo bouw je een offerte op met Maatklaar</h2>
${stappenLijst(stappen)}
<h2>Wat je klant ziet</h2>
<p>De klant krijgt een leesbare offerte met jouw logo en gegevens, een plattegrond of schets waar die van toepassing is, de werkzaamheden, de materialen en de uren, de aannames en het totaal inclusief btw. Hij opent hem als link op zijn telefoon of leest de PDF. Pas je de offerte later aan, dan kun je een herziene versie maken waarin per regel staat wat nieuw, gewijzigd of vervallen is. Hoe tekenen werkt, lees je op <a href="@/offerte-digitaal-ondertekenen/">offerte digitaal ondertekenen</a>, en hoe je de link verstuurt op <a href="@/offerte-maken-via-whatsapp/">offerte maken en versturen via WhatsApp</a>.</p>
<h2>Voorbeelden per soort klus</h2>
<p>Zoek je een voorbeeld voor een specifieke klus? Kijk bij <a href="@/badkamer-offerte-maken-app/">badkamer offerte maken met een app</a>, <a href="@/keuken-offerte-maken/">keuken offerte maken</a>, <a href="@/toilet-renovatie-offerte/">toilet renovatie offerte</a>, <a href="@/vloer-leggen-offerte/">vloer leggen offerte</a>, <a href="@/schilderwerk-offerte-maken/">schilderwerk offerte maken</a>, <a href="@/stucwerk-offerte-maken/">stucwerk offerte maken</a> of <a href="@/aanbouw-offerte-maken/">aanbouw offerte maken</a>. Voor grotere verbouwingen staat de aanpak op <a href="@/verbouwing-calculatie/">verbouwing calculatie</a>. Een overzicht van wat de app doet vind je op <a href="@/gratis-offerte-app/">gratis offerte-app voor aannemers</a> en op de <a href="@/">homepage</a>.</p>
<h2>Gratis, zonder betaalgegevens</h2>
<p>Maatklaar is op dit moment gratis, met alle functies, en je hoeft geen betaalgegevens in te vullen. De berekening is een raming: de afspraak met je klant en de inhoud van de offerte blijven jouw verantwoordelijkheid. Heb je vragen over algemene voorwaarden of wettelijke eisen aan een offerte? Laat die dan controleren door een deskundige.</p>`,
  faq: [
    ['Wat moet er in een offerte van een aannemer staan?', 'Je bedrijfsgegevens, de gegevens van de klant en de klus, een offertenummer en datum, de werkzaamheden met hoeveelheden, materialen en uren, het btw-tarief en totaal, de aannames en wat niet is inbegrepen, de betaaltermijn en de geldigheid.'],
    ['Waarom moet de offerte zeggen wat niet is inbegrepen?', 'Omdat de meeste discussies achteraf gaan over zaken die de klant als vanzelfsprekend zag, zoals schilderwerk, afvoer of herstel van verborgen gebreken. Eén duidelijke regel voorkomt dat.'],
    ['Is er een gratis offerte template voor aannemers?', 'Er zijn veel templates in Word en Excel. Maatklaar is een gratis app die de hoeveelheden uit je maten berekent in plaats van dat je ze zelf invult, en die er een offerte met logo van maakt.'],
    ['Kan ik mijn eigen logo en bedrijfsgegevens op de offerte zetten?', 'Ja. Je vult je bedrijfsprofiel één keer in, met logo, KvK-nummer, btw-nummer en IBAN, en het komt op elke offerte.'],
    ['Kan de klant de offerte digitaal tekenen?', 'Ja. Je stuurt een link, bijvoorbeeld via WhatsApp. De klant opent hem op zijn telefoon en tekent met zijn vinger.'],
    ['Heb ik een account nodig?', 'Nee, een account is niet nodig om een offerte te maken en te versturen. Je gegevens blijven standaard op je eigen apparaat.'],
  ],
  links: [
    ['Lees ook', [
      ['offerte-digitaal-ondertekenen/', 'Offerte digitaal ondertekenen'],
      ['offerte-app-aannemer/', 'Offerte app voor aannemers'],
      ['verbouwing-calculatie/', 'Verbouwing calculatie'],
      ['meerwerkbon-maken/', 'Meerwerkbon maken'],
      ['gratis-offerte-app/', 'Gratis offerte-app voor aannemers'],
      ['maatklaar-vs-alternatieven/', 'Maatklaar vergeleken met andere offerte-apps'],
    ]],
    ['Per regio', [['offerte-maken/', 'Alle provincies en steden']]],
  ],
})
