import { landing, lijst, stappenLijst } from './basis.mjs'

const STAPPEN = [
  ['Start een stucproject', 'Open maatklaar.nl, kies Nieuw project en dan Stucwerk. Je hebt geen account nodig.'],
  ['Meet de ruimte op', 'Vul lengte, breedte en hoogte in en geef deuren en ramen op. De app maakt er een wand- en een plafondvlak van met het netto oppervlak.'],
  ['Beschrijf de ondergrond en afwerking', 'Noteer per vlak de ondergrond (bijvoorbeeld bestaand pleisterwerk), de afwerking (zoals sausklaar) en of voorbereiding nodig is.'],
  ['Stel dikte, verbruik en uren in', 'Controleer de laagdikte in mm, het verbruik in kg per m² per mm, de zakgrootte en de arbeidsnorm per m². Pas ze aan op jouw product en werkwijze.'],
  ['Kies het btw-tarief en verstuur', 'Laat het op 21% staan of bevestig de voorwaarden voor 9%, en stuur de offerte als link of PDF naar je klant.'],
]

export const stucwerkPagina = () => landing({
  pad: 'stucwerk-offerte-maken/',
  kort: 'Stucwerk offerte maken',
  titel: 'Stucwerk offerte maken: m², pleister en uren | Maatklaar',
  meta: 'Stucwerk offerte maken als stukadoor: netto m² voor wand en plafond, kilo’s pleister, voorstrijk, uren en btw per regel. Gratis app, zonder account.',
  h1: 'Stucwerk offerte maken: wand, plafond en pleister uitgerekend',
  stappenNaam: 'Een stucwerk offerte maken met Maatklaar',
  stappen: STAPPEN,
  functies: ['Wand- en plafondvlak uit de maten', 'Pleister in kilo’s en zakken', 'Voorstrijk en arbeidsuren per m²', 'Btw 9% of 21% per regel', 'Offerte als link of PDF', 'Digitaal tekenen door de klant'],
  lead: '<strong>Een stucwerk offerte maken</strong> is voor een stukadoor vooral een kwestie van netjes opsplitsen: wanden en plafond apart, de ondergrond benoemd, de voorbereiding zichtbaar en de afwerking duidelijk. Maatklaar is een gratis offerte-app voor aannemers en vakmensen die uit de maten van de ruimte het netto oppervlak, de hoeveelheid pleister, de voorstrijk en de uren berekent, zodat je bij de klant al een onderbouwde offerte kunt maken.',
  inhoud: (stappen) => `<h2>Waar een goede stucwerk offerte uit bestaat</h2>
<p>Stucwerk lijkt eenvoudig te offreren (een prijs per m²), maar de meeste discussies achteraf komen door wat er niet op de offerte stond. Neem daarom deze onderdelen op:</p>
${lijst([
    '<strong>Wanden en plafond apart.</strong> Het zijn andere werkzaamheden met een ander tempo. Twee regels laten zien waarom ze niet hetzelfde kosten.',
    '<strong>Netto oppervlak.</strong> Meet na aftrek van deuren en ramen, en zeg dat erbij als de klant vraagt hoe je aan het aantal m² komt.',
    '<strong>Ondergrond.</strong> Bestaand pleisterwerk, behang, beton of gipsplaat: de staat van de ondergrond bepaalt hoeveel voorbereiding nodig is.',
    '<strong>Afwerking.</strong> Schrijf op wat je oplevert, bijvoorbeeld sausklaar, zodat de klant weet of er nog een schilder of behanger achteraan moet.',
    '<strong>Voorbereiding.</strong> Voorstrijken, afplakken en kleine reparaties zijn echt werk. Zet ze als eigen post of benoem ze in de omschrijving.',
    '<strong>Niet inbegrepen.</strong> Behang verwijderen, herstel van grote scheuren, schilderwerk en het losnemen van schakelmateriaal.',
  ])}
<h2>Hoe Maatklaar het stucwerk uitrekent</h2>
<p>Uit lengte, breedte en hoogte maakt de app een wandvlak en een plafondvlak: omtrek maal hoogte minus de deuren en ramen, en lengte maal breedte voor het plafond. Per vlak stel je de afwerking in, de laagdikte in millimeters, het pleisterverbruik per m² per mm en de inhoud van een zak. De app berekent daarmee het aantal kilo’s en zakken pleister, de voorstrijk en de arbeidsuren. Verander je een maat, een dikte of een norm, dan verandert alles direct mee, en kleine ruimtes of afwijkende vlakken kun je toevoegen als extra vlak.</p>
<h2>Rekenvoorbeeld: een kamer van 4 × 3 meter</h2>
<p>Met de standaardinstellingen (sausklaar, 2 mm dikte, 1,2 kg pleister per m² per mm, zakken van 20 kg) rekent de app voor een kamer van 4 × 3 m, 2,6 m hoog, met één deur van 0,83 × 2,11 m, het volgende uit:</p>
${lijst([
    '<strong>Wanden (netto):</strong> 34,6 m², omtrek 14 m maal 2,6 m minus de deur',
    '<strong>Plafond:</strong> 12,0 m²',
    '<strong>Pleister wanden:</strong> 83,2 kg, dus 5 zakken van 20 kg',
    '<strong>Pleister plafond:</strong> 28,8 kg, dus 2 zakken van 20 kg',
    '<strong>Voorstrijk:</strong> 5,2 liter voor de wanden en 1,8 liter voor het plafond',
    '<strong>Arbeidsraming:</strong> 20,8 uur voor de wanden en 7,2 uur voor het plafond, inclusief voorbereiding',
  ])}
<p>Dit zijn de uitgangspunten van de app, geen productadvies. Jouw pleister, jouw ondergrond en jouw tempo bepalen de echte waarden: pas dikte, verbruik, zakgrootte en uren per m² aan en controleer het productblad van de fabrikant voordat je de offerte verstuurt.</p>
<h2>Stucwerk en btw: 9% of 21%</h2>
<p>Stucwerk aan een woning kan onder voorwaarden onder het lage btw-tarief van 9% vallen. Maatklaar begint altijd op 21% en schakelt pas naar 9% nadat je hebt bevestigd dat het om een permanente woning gaat die ouder is dan twee jaar. Per vlak kun je het terugzetten. Werk dat niet onder de regeling valt, zoals het plaatsen van gipsplaten, voeg je toe als overig werk, dat op 21% blijft staan. Staan er twee tarieven op één offerte, dan staat het tarief per regel vermeld, en de materialen krijgen hetzelfde tarief als de arbeid van dat vlak. Controleer de voorwaarden altijd bij de Belastingdienst; de app geeft geen fiscale garantie.</p>
<h2>Zo maak je een stucwerk offerte met Maatklaar</h2>
${stappenLijst(stappen)}
<h2>Ook als onderdeel van een grotere klus</h2>
<p>Stucwerk is vaak één regel in een grotere verbouwing: na een nieuwe voorzetwand of na het plaatsen van een plafond. Bij een toilet of badkamer zit stucwerk als werkzaamheid in de checklist, zodat je het niet vergeet. Lees hoe je dat opbouwt in <a href="@/toilet-renovatie-offerte/">een toilet renovatie offerte</a> of in <a href="@/badkamer-offerte-maken/">badkamer offerte maken: stap voor stap</a>. Gaat het om een nieuwe <a href="@/aanbouw-offerte-maken/">aanbouw</a>, dan staat stucwerk ook in de afwerking van het project. Moet er daarna geschilderd worden, kijk dan bij <a href="@/schilderwerk-offerte-maken/">schilderwerk offerte maken</a>.</p>
<h2>Wat je klant krijgt</h2>
<p>De offerte laat je bedrijfsgegevens zien met logo, een offertenummer, de geldigheidsdatum en per onderdeel wat je doet, en je verstuurt hem als link of PDF, bijvoorbeeld via WhatsApp. Je klant tekent op zijn telefoon, zonder iets te installeren, zoals uitgelegd bij <a href="@/offerte-digitaal-ondertekenen/">offerte digitaal ondertekenen</a>. Meer over de app vind je op <a href="@/gratis-offerte-app/">gratis offerte-app voor aannemers</a> en op de <a href="@/">homepage</a>.</p>
<h2>Gratis, zonder betaalgegevens</h2>
<p>Je gebruikt Maatklaar op dit moment gratis, met alle functies, in de browser van je telefoon, tablet of computer. Het vervangt je boekhouding niet; het helpt je sneller van opmeten naar een getekend akkoord.</p>`,
  faq: [
    ['Hoe maak ik een stucwerk offerte?', 'Meet de ruimte op, splits wanden en plafond in aparte vlakken met het netto oppervlak, noteer ondergrond en afwerking, bereken pleister, voorstrijk en uren en voeg je eigen uurtarief en btw-tarief toe. In Maatklaar doe je dat in een stucproject.'],
    ['Hoeveel pleister heb ik nodig per m²?', 'Dat hangt af van het product en de laagdikte. De app rekent standaard met 1,2 kg per m² per mm en 2 mm dikte; je past beide aan naar het productblad van jouw pleister.'],
    ['Kan ik wanden en plafond apart offreren?', 'Ja. De app maakt aparte vlakken voor wanden en plafond, elk met eigen oppervlak, afwerking, dikte en uren per m². Je kunt extra vlakken toevoegen.'],
    ['Is stucwerk 9% of 21% btw?', 'Onder voorwaarden kan stucwerk aan een woning ouder dan twee jaar 9% zijn. De app begint op 21% en schakelt pas om na jouw bevestiging, per vlak terug te zetten. Controleer de voorwaarden bij de Belastingdienst.'],
    ['Kan ik behang verwijderen of herstelwerk als aparte regel opnemen?', 'Ja, als overig werk of in de omschrijving van het vlak. Overig werk staat standaard op 21% btw. Zet wat niet is inbegrepen duidelijk in de aannames van de offerte.'],
    ['Heb ik een account nodig?', 'Nee. Je kunt direct beginnen en je gegevens blijven standaard op je eigen apparaat. Een gratis account is optioneel.'],
  ],
  links: [
    ['Lees ook', [
      ['schilderwerk-offerte-maken/', 'Schilderwerk offerte maken'],
      ['toilet-renovatie-offerte/', 'Toilet renovatie offerte'],
      ['aanbouw-offerte-maken/', 'Aanbouw offerte maken'],
      ['offerte-voorbeeld-aannemer/', 'Offerte voorbeeld voor aannemers'],
      ['gratis-offerte-app/', 'Gratis offerte-app voor aannemers'],
    ]],
    ['Per regio', [['offerte-maken/', 'Alle provincies en steden']]],
  ],
})
