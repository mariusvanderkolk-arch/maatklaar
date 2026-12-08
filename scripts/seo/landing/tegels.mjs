import { landing, lijst, stappenLijst } from './basis.mjs'

const STAPPEN = [
  ['Meet de ruimte', 'Vul lengte, breedte en hoogte in en geef deuren en ramen op. De app rekent vloer, wand, omtrek en de aftrek van openingen uit.'],
  ['Kies het tegelformaat', 'Geef lengte, breedte, dikte en voegbreedte van de tegel op, en hoeveel m² er in een doos zit.'],
  ['Controleer het snijverlies', 'Het standaard snijverlies hangt af van de ruimte; je past het percentage zelf aan als je diagonaal legt of veel zaagwerk verwacht.'],
  ['Lees de hoeveelheden af', 'De app toont dozen, tegellijm, voegmiddel, voorstrijk, kit en profielen, met de berekening erbij.'],
  ['Zet het in je offerte', 'Vul je eigen inkoopprijzen in, en de hoeveelheden gaan rechtstreeks de offerte in.'],
]

export const tegelsPagina = () => landing({
  pad: 'tegels-berekenen/',
  kort: 'Tegels berekenen',
  titel: 'Tegels berekenen: dozen, lijm, voeg en snijverlies | Maatklaar',
  meta: 'Tegels berekenen voor vloer en wand: m², snijverlies, dozen, tegellijm en voeg. Met formules en een rekenvoorbeeld. Gratis app voor tegelzetters.',
  h1: 'Tegels berekenen: hoeveel tegels, lijm en voeg heb je nodig?',
  stappenNaam: 'Tegels, lijm en voeg berekenen met Maatklaar',
  stappen: STAPPEN,
  functies: ['Tegels per doos met snijverlies', 'Tegellijm per tegelformaat', 'Voegmiddel naar tegel- en voegmaat', 'Waterdichting, primer, kit en profielen', 'Eigen prijzen en uurtarief', 'Offerte als link of PDF'],
  lead: '<strong>Tegels berekenen</strong> gaat niet alleen over het aantal m². Wie een vloer of wand tegelt, moet ook weten hoeveel dozen hij inkoopt, hoeveel snijverlies hij rekent, en hoeveel tegellijm en voeg erbij hoort. Hieronder staan de formules die Maatklaar gebruikt, met een rekenvoorbeeld. Maatklaar is een gratis app voor aannemers en tegelzetters die dit uit de maten van de ruimte voor je uitrekent en meteen in je offerte zet.',
  inhoud: (stappen) => `<h2>Stap 1: het oppervlak in m²</h2>
<p>Voor een vloer is dat lengte maal breedte. Voor wanden is het omtrek maal tegelhoogte, minus de deuren en ramen die binnen die hoogte vallen. Tegel je een nis, een douchewand of een spatwand, tel die dan apart op. Meet netto: een deur van 0,83 bij 2,11 m haalt 1,75 m² van een wand af als je tot het plafond tegelt, en minder als je maar tot 1,2 m tegelt. Maatklaar rekent die aftrek zelf uit, ook als je de hoogte van de tegels later aanpast.</p>
<h2>Stap 2: snijverlies erbij</h2>
<p>Je koopt nooit exact het oppervlak. Er gaat tegel verloren aan zaagsneden, breuk en rondom de randen. De formule is eenvoudig: netto m² maal (1 plus het percentage snijverlies). Hoeveel dat is, hangt af van de ruimte en het legpatroon. Maatklaar gebruikt als beginwaarde 10% voor badkamer en keuken, 12% voor een toilet, omdat daar relatief veel gezaagd wordt, en 7% voor een vloer of woonkamer en een aanbouw. Leg je diagonaal of in een verband met grote tegels, dan reken je meestal meer; je past het percentage per project aan.</p>
<h2>Stap 3: dozen in plaats van m²</h2>
<p>Tegels worden per doos verkocht. De m² inclusief snijverlies deel je door de m² per doos en rond je naar boven af, want een halve doos bestaat niet. Een veelvoorkomende doos van 60 × 60 cm bevat vier tegels en dekt 1,44 m². Het aantal losse tegels per m² volgt uit de tegelmaat:</p>
${lijst([
    '<strong>30 × 30 cm:</strong> ongeveer 11,1 tegels per m²',
    '<strong>30 × 60 cm:</strong> ongeveer 5,6 tegels per m²',
    '<strong>60 × 60 cm:</strong> ongeveer 2,8 tegels per m²',
    '<strong>80 × 80 cm:</strong> ongeveer 1,6 tegels per m²',
    '<strong>60 × 120 cm:</strong> ongeveer 1,4 tegels per m²',
  ])}
<h2>Stap 4: tegellijm</h2>
<p>Het lijmverbruik hangt af van de langste zijde van de tegel, want grotere tegels hebben een grotere lijmkam nodig. Maatklaar rekent per m² netto tegeloppervlak met de volgende uitgangspunten:</p>
${lijst([
    '<strong>Tot en met 30 cm:</strong> 3,5 kg per m² (lijmkam van 6 tot 8 mm)',
    '<strong>Tot en met 60 cm:</strong> 4,5 kg per m² (lijmkam van 10 mm)',
    '<strong>Groter dan 60 cm:</strong> 5,5 kg per m² (lijmkam van 12 mm, met dubbel lijmen)',
  ])}
<p>De zakken zijn van 25 kg en worden naar boven afgerond. Het zijn richtwaarden: kijk voor de definitieve waarden naar het productblad van de lijm die je gebruikt.</p>
<h2>Stap 5: voegmiddel</h2>
<p>Voor voegmiddel gebruikt de app de gangbare formule van fabrikanten: (A + B) gedeeld door (A × B), maal voegbreedte, maal tegeldikte, maal 1,6 (de dichtheid), met A en B in millimeters. De uitkomst is het aantal kg per m², waar Maatklaar 10% reserve bij telt. Zakken zijn van 5 kg. Een tegel van 60 × 60 cm met een voeg van 3 mm en een dikte van 10 mm komt uit op 0,16 kg per m²; een tegel van 30 × 60 cm met een voeg van 2 mm en 9 mm dikte op 0,144 kg per m².</p>
<h2>Rekenvoorbeeld: een vloer van 12 m²</h2>
<p>Je tegelt een vloer van 12 m² met tegels van 60 × 60 cm (dozen van 1,44 m², voeg 3 mm, dikte 10 mm) en rekent 10% snijverlies:</p>
${lijst([
    '<strong>Tegels:</strong> 12 m² × 1,10 = 13,2 m², gedeeld door 1,44 geeft 9,2, dus <strong>10 dozen</strong> (14,4 m²)',
    '<strong>Tegellijm:</strong> 12 m² × 4,5 kg = 54 kg, dus <strong>3 zakken</strong> van 25 kg',
    '<strong>Voegmiddel:</strong> 12 m² × 0,16 kg = 1,9 kg plus 10% reserve = 2,1 kg, dus <strong>1 zak</strong> van 5 kg',
  ])}
<p>Voor een badkamer komen daar nog de voorstrijk (0,15 liter per m², in bussen van 5 liter), de waterdichting (1,4 kg per m² vloer en douchewanden tot 2,1 m, in emmers van 7 kg), sanitairkit (ongeveer 8 m voeg per koker van 310 ml) en tegelprofielen (per 2,5 m) bij. Een compleet voorbeeld staat op <a href="@/badkamer-offerte-maken-app/">badkamer offerte maken met een app</a>, en het verschil bij een klein toilet lees je op <a href="@/toilet-renovatie-offerte/">toilet renovatie offerte</a>.</p>
<h2>Zo laat je Maatklaar het rekenen</h2>
${stappenLijst(stappen)}
<h2>Van berekening naar offerte</h2>
<p>De hoeveelheden zijn pas nuttig als ze in je offerte komen. In Maatklaar gaan de berekende dozen, zakken en kokers direct naar de inkooplijst en de offerte, waar je ze met je eigen inkoopprijzen en uurtarief verder uitwerkt. Lees hoe je dat aanpakt in <a href="@/tegelzetter-offerte/">tegelzetter offerte maken</a>, of bekijk het geheel op <a href="@/gratis-offerte-app/">gratis offerte-app voor aannemers</a>. Heb je een vloer van laminaat of PVC? Dan staat de berekening op <a href="@/vloer-leggen-offerte/">vloer leggen offerte maken</a>. Starten kan direct op de <a href="@/">homepage</a>.</p>
<h2>Waarom de uitkomst een raming blijft</h2>
<p>Elke berekening is een schatting op basis van vuistregels. Een scheve wand, een dikke lijmlaag, een afwijkende tegel of een andere voegbreedte verandert de uitkomst. Controleer daarom de hoeveelheden tegen het productblad en je eigen ervaring voordat je bestelt of een offerte verstuurt. Maatklaar toont bij elke regel hoe het bedrag is opgebouwd, zodat je kunt zien waar je eventueel wilt bijstellen.</p>
<h2>Gratis, zonder betaalgegevens</h2>
<p>Maatklaar is op dit moment gratis met alle functies en werkt in de browser van je telefoon, zonder installatie en zonder account.</p>`,
  faq: [
    ['Hoeveel tegels heb ik nodig voor mijn vloer?', 'Bereken het vloeroppervlak (lengte maal breedte), tel snijverlies erbij (bijvoorbeeld 10%) en deel door de m² per doos. Rond naar boven af op hele dozen.'],
    ['Hoeveel snijverlies moet ik rekenen bij tegels?', 'Vaak ongeveer 7 tot 12%, afhankelijk van de ruimte en het legpatroon. Maatklaar begint bij 10% voor een badkamer, 12% voor een toilet en 7% voor een vloer, en je past het aan.'],
    ['Hoeveel tegellijm heb ik nodig per m²?', 'Maatklaar rekent met 3,5 kg per m² voor tegels tot 30 cm, 4,5 kg tot 60 cm en 5,5 kg daarboven, in zakken van 25 kg. Controleer altijd het productblad van je lijm.'],
    ['Hoeveel voegmiddel heb ik nodig?', 'Dat volgt uit de tegelmaat, de voegbreedte en de tegeldikte. Voor tegels van 60 × 60 cm met een voeg van 3 mm en een dikte van 10 mm is dat ongeveer 0,16 kg per m², plus reserve.'],
    ['Telt de app deuren en ramen mee?', 'Ja. Deuren en ramen die je opgeeft worden van het wandoppervlak afgetrokken, en alleen het deel dat binnen de tegelhoogte valt.'],
    ['Is Maatklaar gratis?', 'Ja. Maatklaar is op dit moment gratis te gebruiken, zonder account en zonder betaalgegevens.'],
  ],
  links: [
    ['Lees ook', [
      ['tegelzetter-offerte/', 'Offerte voor tegelzetters'],
      ['badkamer-offerte-maken-app/', 'Badkamer offerte maken met een app'],
      ['toilet-renovatie-offerte/', 'Toilet renovatie offerte'],
      ['vloer-leggen-offerte/', 'Vloer leggen offerte'],
      ['gratis-offerte-app/', 'Gratis offerte-app voor aannemers'],
    ]],
    ['Per regio', [['offerte-maken/', 'Alle provincies en steden']]],
  ],
})
