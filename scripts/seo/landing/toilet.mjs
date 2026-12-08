import { landing, lijst, stappenLijst } from './basis.mjs'

const STAPPEN = [
  ['Start een toiletproject', 'Open maatklaar.nl, kies Nieuw project en dan Toilet. Je hebt geen account nodig. De checklist en de standaardmaten van een toilet staan klaar.'],
  ['Meet het toilet op', 'Vul lengte, breedte, plafondhoogte en tegelhoogte in en geef de deur op. Geen maten bij de hand? Tik op “Voorbeeldmaten invullen”.'],
  ['Vink de werkzaamheden aan', 'Kies wat je doet: sloop, voorzetwand, tegelwerk, hangtoilet, fonteintje, ventilatie, kitwerk, stucwerk en accessoires.'],
  ['Controleer tegels en materialen', 'Kies het tegelformaat voor wand en vloer en zie hoeveel dozen, lijm, voeg, kit en profielen nodig zijn. Het snijverlies staat voor een toilet hoger dan bij een grote ruimte.'],
  ['Stuur de offerte', 'Vul je eigen prijzen en uurtarief in en stuur de offerte als link of PDF. De klant tekent op zijn telefoon.'],
]

export const toiletPagina = () => landing({
  pad: 'toilet-renovatie-offerte/',
  kort: 'Toilet renovatie offerte',
  titel: 'Toilet renovatie offerte maken: checklist en voorbeeld | Maatklaar',
  meta: 'Een offerte voor een toilet renovatie maken: voorzetwand, hangtoilet, tegels en snijverlies in een kleine ruimte. Met rekenvoorbeeld, gratis zonder account.',
  h1: 'Toilet renovatie offerte maken: checklist en rekenvoorbeeld',
  stappenNaam: 'Een toilet renovatie offerte maken met Maatklaar',
  stappen: STAPPEN,
  functies: ['Toiletproject met eigen checklist', 'Voorzetwand en inbouwreservoir', 'Wand- en vloertegels met snijverlies', 'Eigen prijzen en uurtarief', 'Offerte als link of PDF', 'Digitaal tekenen door de klant'],
  lead: '<strong>Een offerte voor een toilet renovatie</strong> lijkt klein werk, maar een toilet van één bij één meter heeft verhoudingsgewijs de meeste details van het hele huis: een voorzetwand voor het inbouwreservoir, tegelwerk met veel zaagwerk, een fonteintje en elektra. Maatklaar is een gratis offerte-app voor aannemers en tegelzetters met een eigen projecttype voor het toilet, zodat je de maten opneemt, de materialen laat uitrekenen en een duidelijke offerte verstuurt.',
  inhoud: (stappen) => `<h2>Waarom een toilet apart offreren?</h2>
<p>Een toilet is geen kleine badkamer. De wanden zijn kort, er zitten weinig m² tegels in maar relatief veel zaagsneden, en het hangtoilet vraagt een voorzetwand met een inbouwreservoir die eerst moet worden opgebouwd. Wie een toilet offreert met de vuistregels van een badkamer, vergeet posten of rekent te krap. Een eigen projecttype met een eigen checklist en een hoger standaard snijverlies (12% in plaats van 10%) voorkomt dat.</p>
<h2>Checklist: wat staat er in een toilet offerte?</h2>
${lijst([
    '<strong>Sloop en afvoer:</strong> oude tegels, toilet en fontein verwijderen en puin afvoeren.',
    '<strong>Voorzetwand:</strong> metalstud-profielen met vochtwerend gips, bedoeld voor het inbouwreservoir.',
    '<strong>Hangtoilet:</strong> inbouwreservoir, toiletpot, bedieningsplaat en eventueel een geluidsisolatiemat.',
    '<strong>Fonteintje:</strong> fontein met kraan, sifon en afvoer.',
    '<strong>Wandtegels:</strong> halfhoog of tot het plafond, inclusief lijm, voeg en afwerkprofielen.',
    '<strong>Vloertegels:</strong> meestal een klein oppervlak, maar vaak met meerdere zaagsneden rond de deur en het toilet.',
    '<strong>Ventilatie en elektra:</strong> afzuiging en verlichting, als ze bij de klus horen.',
    '<strong>Kitwerk, stucwerk en accessoires:</strong> kitten, plafond afwerken en toiletrol- en borstelhouder plaatsen.',
  ])}
<p>Een toilet heeft eigen standaardwaarden in de app: een ruimte van 1,3 × 0,9 m met een plafond van 2,5 m, een deur van 0,73 × 2,01 m en een tegelhoogte van 1,2 m. Alles is aan te passen aan jouw situatie.</p>
<h2>Rekenvoorbeeld: een toilet van 1,4 × 0,95 meter</h2>
<p>Dit rekent de app uit met de voorbeeldmaten: plafondhoogte 2,5 m, tegels tot 1,2 m hoogte, één deur van 0,73 × 2,01 m, wandtegels van 30 × 60 cm, vloertegels van 60 × 60 cm en 12% snijverlies:</p>
${lijst([
    '<strong>Vloer:</strong> 1,33 m², omtrek 4,7 m',
    '<strong>Wand tot 1,2 m (netto):</strong> 4,8 m²',
    '<strong>Wandtegels:</strong> 4 dozen van 1,44 m²',
    '<strong>Vloertegels:</strong> 2 dozen van 1,44 m²',
    '<strong>Tegellijm:</strong> 2 zakken van 25 kg, <strong>voegmiddel:</strong> 1 zak van 5 kg, <strong>kit:</strong> 2 kokers',
    '<strong>Voorzetwand:</strong> 5 metalstud-profielen van 3 m en 3 vochtwerende gipsplaten',
    '<strong>Arbeidsraming:</strong> onder meer 4 uur voor de voorzetwand, 5 uur voor het hangtoilet, 3 uur voor het fonteintje en 5,2 uur voor de wandtegels',
  ])}
<p>Let op: dit is een rekenvoorbeeld met instelbare uitgangspunten. De uren zijn een indicatieve schatting op basis van eenvoudige normen, en het is jouw ervaring en jouw werkwijze die bepalen wat je in de offerte zet. De prijzen reken je met je eigen inkoopprijzen en uurtarief; controleer de berekening altijd voordat je de offerte verstuurt.</p>
<h2>Zo maak je een toilet renovatie offerte met Maatklaar</h2>
${stappenLijst(stappen)}
<h2>Wat is vaak vergeten bij een toilet?</h2>
<p>De app helpt je met een controle op posten die vaak ontbreken. Denk aan sloopwerk, afvoer van puin, kitwerk, leidingwerk, elektra en ventilatie: staan ze nog niet in je offerte, dan stelt de app voor om ze toe te voegen. Ook waarschuwt Maatklaar als je de standaardmaten van het projecttype niet hebt aangepast, zodat je niet per ongeluk een offerte verstuurt over een toilet dat er niet is. Zet in de aannames wat niet is inbegrepen, zoals schilderwerk of werk door de loodgieter of elektricien buiten de genoemde werkzaamheden.</p>
<h2>Tegelwerk in een kleine ruimte</h2>
<p>Hoe tegels, lijm en voeg worden berekend, lees je in <a href="@/tegels-berekenen/">tegels berekenen: hoeveel tegels, lijm en voeg heb je nodig?</a>. Een toilet vraagt meer snijverlies dan een grote vloer; kijk daarom ook naar <a href="@/tegelzetter-offerte/">de offerte voor tegelzetters</a>. Maak je ook de badkamer, dan staat de aanpak in <a href="@/badkamer-offerte-maken-app/">badkamer offerte maken met een app</a>, en moet het plafond nog gestuct worden, dan helpt <a href="@/stucwerk-offerte-maken/">stucwerk offerte maken</a>.</p>
<h2>Gratis, zonder betaalgegevens</h2>
<p>Maatklaar kost op dit moment niets en heeft alle functies, ook voor een toilet. Het werkt in de browser van je telefoon. Meer lezen? Ga naar <a href="@/gratis-offerte-app/">gratis offerte-app voor aannemers</a> of naar de <a href="@/">homepage</a>.</p>`,
  faq: [
    ['Wat moet er in een offerte voor een toilet renovatie?', 'Sloop en afvoer, de voorzetwand voor het inbouwreservoir, het hangtoilet, het fonteintje, wand- en vloertegels, ventilatie en elektra, kitwerk, stucwerk en accessoires, plus wat niet is inbegrepen.'],
    ['Hoeveel snijverlies reken ik voor een toilet?', 'In een kleine ruimte gaat meer tegel verloren aan zaagwerk. Maatklaar gebruikt voor een toilet standaard 12%, tegenover 10% bij een badkamer. Je past het zelf aan.'],
    ['Kan ik een toilet offerte op mijn telefoon maken?', 'Ja. Maatklaar werkt in de browser van je telefoon, tablet en computer. Je kunt de maten ook inspreken.'],
    ['Rekent de app een voorzetwand voor het inbouwreservoir mee?', 'Ja. Als je de voorzetwand aanvinkt, berekent de app de metalstud-profielen en vochtwerende gipsplaten en de uren om hem te plaatsen.'],
    ['Heb ik een account nodig?', 'Nee. Je start direct een toiletproject in je browser. De gegevens blijven standaard op je eigen apparaat; een account is optioneel.'],
    ['Klopt de berekening altijd?', 'Het is een indicatieve raming op basis van je maten, uitgangspunten en prijzen. Controleer de regels voordat je de offerte verstuurt; de afspraak met je klant blijft jouw verantwoordelijkheid.'],
  ],
  links: [
    ['Lees ook', [
      ['tegels-berekenen/', 'Tegels berekenen'],
      ['tegelzetter-offerte/', 'Offerte voor tegelzetters'],
      ['badkamer-offerte-maken-app/', 'Badkamer offerte maken met een app'],
      ['stucwerk-offerte-maken/', 'Stucwerk offerte maken'],
      ['offerte-digitaal-ondertekenen/', 'Offerte digitaal ondertekenen'],
      ['gratis-offerte-app/', 'Gratis offerte-app voor aannemers'],
    ]],
    ['Per regio', [['offerte-maken/', 'Alle provincies en steden']]],
  ],
})
