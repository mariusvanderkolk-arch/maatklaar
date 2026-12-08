import { landing, lijst, stappenLijst } from './basis.mjs'

const STAPPEN = [
  ['Start een vloerproject', 'Open maatklaar.nl, kies Nieuw project en dan Vloer & woonkamer. Geen account nodig. De checklist voor een vloer staat klaar.'],
  ['Meet de ruimte op', 'Vul lengte en breedte in en geef de deuren op. Wil je eerst zien hoe het werkt? Tik op “Voorbeeldmaten invullen”.'],
  ['Kies de vloer', 'Kies laminaat of PVC en het aantal m² per pak, of kies een tegelvloer. Vink sloop, egaliseren, ondervloer, plinten en het inkorten van deuren aan voor zover ze bij de klus horen.'],
  ['Controleer de hoeveelheden', 'De app toont pakken, rollen ondervloer, lengtes plint en montagekit, plus de uren per werkzaamheid. Pas snijverlies en eigen prijzen aan.'],
  ['Stuur de offerte', 'Zet je uurtarief erbij en stuur de offerte als link of PDF, bijvoorbeeld via WhatsApp. De klant tekent digitaal op zijn telefoon.'],
]

export const vloerPagina = () => landing({
  pad: 'vloer-leggen-offerte/',
  kort: 'Vloer leggen offerte',
  titel: 'Vloer leggen offerte maken: laminaat, PVC en plinten | Maatklaar',
  meta: 'Een offerte voor vloer leggen maken: laminaat of PVC per pak, ondervloer, plinten en uren uitgerekend uit de maten. Gratis app, zonder account.',
  h1: 'Vloer leggen offerte maken: laminaat, PVC, ondervloer en plinten',
  stappenNaam: 'Een offerte voor het leggen van een vloer maken met Maatklaar',
  stappen: STAPPEN,
  functies: ['Laminaat en PVC per pak', 'Ondervloer en plinten', 'Egaliseren en dekvloer', 'Vloerverwarming', 'Offerte als link of PDF', 'Digitaal tekenen door de klant'],
  lead: '<strong>Een offerte voor het leggen van een vloer</strong> bestaat uit meer dan de klikvloer zelf. De ondervloer, de plinten, het inkorten van deuren, het overgangsprofiel en het verwijderen van de oude vloer maken samen het verschil tussen een offerte die klopt en een klus waar je op toelegt. Maatklaar is een gratis offerte-app voor aannemers en vloerenleggers die uit de maten van de ruimte het aantal pakken, rollen en lengtes uitrekent en er een offerte met je eigen prijzen van maakt.',
  inhoud: (stappen) => `<h2>Wat zit er in een offerte voor een vloer?</h2>
<p>Een klant ziet vooral de vloer, maar jij weet dat het werk eromheen minstens zo belangrijk is. Zet deze onderdelen op je offerte, of zeg er bewust bij dat ze niet zijn inbegrepen:</p>
${lijst([
    '<strong>Oude vloer verwijderen en afvoeren</strong>, met de containerkosten of puinzakken die daarbij horen.',
    '<strong>Ondergrond.</strong> Egaliseren van een oneffen vloer of, bij een nieuwe dekvloer, het storten en laten uitharden.',
    '<strong>Ondervloer</strong> voor geluid en vocht onder de klikvloer.',
    '<strong>De vloer zelf</strong>: laminaat, PVC of tegels, inclusief snijverlies.',
    '<strong>Plinten</strong> langs alle wanden, minus de deuren, met montagekit.',
    '<strong>Deuren inkorten en overgangsprofielen</strong> waar de nieuwe vloer hoger uitkomt of aansluit op een andere vloer.',
    '<strong>Vloerverwarming</strong>, als die onder de nieuwe vloer komt.',
  ])}
<h2>Zo rekent Maatklaar een vloer uit</h2>
<p>Uit lengte en breedte volgt het vloeroppervlak, en uit de omtrek minus de deurbreedte de lengte plint. Laminaat en PVC rekent de app per pak: het oppervlak plus snijverlies, gedeeld door de m² per pak en naar boven afgerond. Standaard is dat 7% snijverlies, een pak laminaat van 2,22 m² en een pak PVC van 2,16 m²; je past het aan op de verpakking van jouw leverancier. De ondervloer krijgt 5% overlap en wordt per rol van 10 m² berekend. Plinten krijgen 10% zaagverlies en worden berekend in lengtes van 2,4 m. Voor het egaliseren rekent de app met 1,6 kg per m² per mm laagdikte, in zakken van 25 kg. Elektrische vloerverwarming dekt in de berekening ongeveer 70% van de vloer, omdat je niet onder vaste meubels en het toilet verwarmt.</p>
<h2>Rekenvoorbeeld: een woonkamer van 6,5 × 4,2 meter</h2>
<p>Dit rekent de app uit met de voorbeeldmaten: een woonkamer van 6,5 × 4,2 m met één deur van 0,93 m breed, laminaat in pakken van 2,22 m² en 7% snijverlies:</p>
${lijst([
    '<strong>Vloer:</strong> 27,3 m², omtrek 21,4 m',
    '<strong>Laminaat:</strong> 29,2 m² inclusief snijverlies, dus 14 pakken van 2,22 m²',
    '<strong>Ondervloer:</strong> 28,7 m² inclusief overlap, dus 3 rollen van 10 m²',
    '<strong>Plinten:</strong> 20,5 m langs de wanden (21,4 m minus de deur), 22,5 m met zaagverlies, dus 10 lengtes van 2,4 m',
    '<strong>Montagekit voor de plinten:</strong> 2 kokers van 310 ml',
    '<strong>Arbeidsraming:</strong> 8,2 uur laminaat leggen, 4,1 uur oude vloer verwijderen, 4,1 uur plinten plaatsen, 1,4 uur ondervloer en 0,8 uur deuren inkorten',
  ])}
<p>Dit is een rekenvoorbeeld met instelbare uitgangspunten. Jouw vloer, de verpakkingsgrootte en je legpatroon bepalen de echte hoeveelheden, en de uren zijn een indicatieve schatting. Controleer de berekening altijd voordat je de offerte verstuurt.</p>
<h2>Laminaat, PVC of tegels?</h2>
<p>Het projecttype Vloer & woonkamer ondersteunt zowel een klikvloer als een tegelvloer. Kies je tegels, dan rekent de app de dozen, lijm en voeg uit zoals bij andere tegelwerkzaamheden; hoe dat werkt, lees je in <a href="@/tegels-berekenen/">tegels berekenen</a>. Bij een vloer op een nieuwe dekvloer of met vloerverwarming zet je die werkzaamheden erbij, zodat je ze niet vergeet in je offerte.</p>
<h2>Zo maak je een vloer offerte met Maatklaar</h2>
${stappenLijst(stappen)}
<h2>Vergeet je niets?</h2>
<p>Bij een vloerproject let de app mee op posten die vaak ontbreken: de ondervloer, de plinten en het inkorten van deuren. Staan ze nog niet in je offerte, dan krijg je een melding en voeg je ze met één tik toe, of je geeft aan dat ze niet nodig zijn. Zo voorkom je dat je pas bij de oplevering ontdekt dat de deuren niet meer sluiten.</p>
<h2>Meerwerk en afspraken met de klant</h2>
<p>Blijkt de vloer onder het oude laminaat toch hol of vochtig? Leg het vast met een <a href="@/meerwerkbon-maken/">meerwerkbon</a> en laat de klant akkoord geven, voordat je doorwerkt. Hoe de klant je offerte tekent, staat op <a href="@/offerte-digitaal-ondertekenen/">offerte digitaal ondertekenen</a>. Werk je vaker op locatie, lees dan ook <a href="@/offerte-maken-via-whatsapp/">offerte maken en versturen via WhatsApp</a> en de pagina <a href="@/gratis-offerte-app/">gratis offerte-app voor aannemers</a>. Je kunt direct beginnen op de <a href="@/">homepage van Maatklaar</a>.</p>
<h2>Gratis, zonder betaalgegevens</h2>
<p>Alle functies van Maatklaar zijn op dit moment gratis. Je werkt in de browser van je telefoon, tablet of computer en hoeft niets te installeren.</p>`,
  faq: [
    ['Wat moet er in een offerte voor het leggen van een vloer?', 'De vloer zelf met snijverlies, de ondervloer, de plinten, het verwijderen van de oude vloer, het egaliseren van de ondergrond, het inkorten van deuren en overgangsprofielen, en een duidelijke omschrijving van wat niet is inbegrepen.'],
    ['Hoeveel laminaat of PVC moet ik rekenen?', 'Het vloeroppervlak plus snijverlies, afgerond op hele pakken. De app rekent standaard met 7% snijverlies en 2,22 m² per pak laminaat of 2,16 m² per pak PVC. Beide pas je aan.'],
    ['Rekent de app plinten en ondervloer mee?', 'Ja. De ondervloer wordt per rol van 10 m² berekend met 5% overlap en de plinten volgen uit de omtrek minus de deuren, met 10% zaagverlies.'],
    ['Kan ik ook een tegelvloer of vloerverwarming opnemen?', 'Ja. Je kunt tegels kiezen in plaats van laminaat of PVC, en vloerverwarming, egaliseren en een nieuwe dekvloer als werkzaamheid toevoegen.'],
    ['Kan ik de offerte op mijn telefoon maken?', 'Ja. Maatklaar werkt in de browser van je telefoon, tablet en computer, en je kunt de maten ook inspreken.'],
    ['Heb ik een account nodig?', 'Nee. Open de app en begin, zonder inlog. Je projecten staan standaard op je eigen apparaat; een gratis account is optioneel.'],
    ['Klopt de berekening altijd?', 'Het is een indicatieve raming op basis van je maten en uitgangspunten. Controleer de regels voordat je de offerte verstuurt.'],
  ],
  links: [
    ['Lees ook', [
      ['tegels-berekenen/', 'Tegels berekenen'],
      ['meerwerkbon-maken/', 'Meerwerkbon maken'],
      ['offerte-digitaal-ondertekenen/', 'Offerte digitaal ondertekenen'],
      ['offerte-maken-via-whatsapp/', 'Offerte via WhatsApp'],
      ['gratis-offerte-app/', 'Gratis offerte-app voor aannemers'],
    ]],
    ['Per regio', [['offerte-maken/', 'Alle provincies en steden']]],
  ],
})
