import { landing, lijst, stappenLijst } from './basis.mjs'

const STAPPEN = [
  ['Start een schilderproject', 'Open maatklaar.nl, kies Nieuw project en dan Schilderwerk. Geen account nodig; je gegevens blijven standaard op je eigen apparaat.'],
  ['Meet de ruimtes op', 'Vul per ruimte lengte, breedte en hoogte in en geef deuren en ramen op. Je kunt tot vijf rechthoekige ruimtes in één schilderplattegrond zetten.'],
  ['Kies wat er geschilderd wordt', 'Selecteer per wand en het plafond of het meegaat, en geef elke wand een kleurcode of naam. Houtwerk en overig werk voeg je als apart onderdeel toe.'],
  ['Stel lagen, verbruik en uren in', 'Controleer het aantal lagen, het verfverbruik per m² en de arbeidsnorm per m². De app rekent liters, bussen en uren uit.'],
  ['Kies het btw-tarief en verstuur', 'Laat het tarief op 21% staan of bevestig de voorwaarden voor 9%. Stuur de offerte als link of PDF; de klant tekent op zijn telefoon.'],
]

export const schilderwerkPagina = () => landing({
  pad: 'schilderwerk-offerte-maken/',
  kort: 'Schilderwerk offerte maken',
  titel: 'Schilderwerk offerte maken: m², lagen en btw | Maatklaar',
  meta: 'Schilderwerk offerte maken met een gratis app: netto m² per wand, liters verf, voorstrijk, uren en 9% of 21% btw per regel. Probeer het zonder account.',
  h1: 'Schilderwerk offerte maken: van m² tot getekende offerte',
  stappenNaam: 'Een schilderwerk offerte maken met Maatklaar',
  stappen: STAPPEN,
  functies: ['Schilderplattegrond met meerdere ruimtes', 'Kleurcode per wand', 'Verf, voorstrijk en uren berekenen', 'Btw 9% of 21% per regel', 'Offerte als link of PDF', 'Digitaal tekenen door de klant'],
  lead: '<strong>Een schilderwerk offerte maken</strong> begint bij de vraag: hoeveel m² schilder je echt? Een offerte voor binnenschilderwerk valt of staat met het netto oppervlak per wand, het aantal lagen en de voorbereiding. Maatklaar is een gratis offerte-app voor aannemers en schilders die vanuit de maten van de ruimte het oppervlak, de liters verf, de voorstrijk en de uren uitrekent, en er een offerte van maakt met je eigen uurtarief en logo.',
  inhoud: (stappen) => `<h2>Wat hoort er in een schilderwerk offerte?</h2>
<p>Een schildersofferte die niet tot discussie leidt, beschrijft per onderdeel wat je doet en op welke ondergrond. De punten die in de praktijk het vaakst ontbreken:</p>
${lijst([
    '<strong>Oppervlak per onderdeel.</strong> Wanden, plafond, kozijnen en deuren apart, in m² of per stuk, zodat de klant kan narekenen waar het bedrag vandaan komt.',
    '<strong>Voorbereiding.</strong> Schuren, ontvetten, gaten vullen en voorstrijken kosten tijd. Zet ze als eigen regel of benoem ze duidelijk in de omschrijving.',
    '<strong>Aantal lagen en soort afwerking.</strong> Twee lagen muurverf is iets anders dan een dekkende laag lak op houtwerk.',
    '<strong>Kleuren.</strong> Welke wand krijgt welke kleur? Als je de kleurcodes op de offerte zet, voorkom je misverstanden bij het inkopen.',
    '<strong>Wat niet is inbegrepen.</strong> Stucwerk, herstel van houtrot, behang verwijderen, steigers en meubels verplaatsen.',
    '<strong>Btw-tarief per regel.</strong> Schilderwerk aan een woning kan onder voorwaarden 9% zijn, ander werk blijft 21%.',
  ])}
<h2>Zo bepaalt Maatklaar het schilderoppervlak</h2>
<p>De app rekent met netto m²: omtrek van de ruimte maal de hoogte, minus de deuren en ramen die je opgeeft. Het plafond is lengte maal breedte. Je hoeft dus niet met een rekenmachine langs elke wand, en als je een raam vergeet of een maat aanpast, verandert de berekening direct mee. Verschillende ruimtes zet je in één schilderplattegrond, waarin je elke wand en het plafond apart aan- of uitzet. Een wand die niet geschilderd wordt, telt dan niet mee in liters, uren en offerte.</p>
<h2>Rekenvoorbeeld: een kamer van 4 × 3 meter</h2>
<p>Dit rekent de app met de standaardinstellingen uit voor een slaapkamer van 4 × 3 m, 2,6 m hoog, met één deur van 0,83 × 2,11 m, waarbij wanden en plafond twee lagen krijgen:</p>
${lijst([
    '<strong>Wanden (netto):</strong> 34,6 m² (omtrek 14 m maal 2,6 m, minus de deur)',
    '<strong>Plafond:</strong> 12,0 m²',
    '<strong>Verf wanden:</strong> 6,9 liter, dus 3 bussen van 2,5 liter',
    '<strong>Verf plafond:</strong> 2,4 liter, dus 1 bus van 2,5 liter',
    '<strong>Voorstrijk:</strong> 5,2 liter voor de wanden (2 bussen van 5 liter) en 1,8 liter voor het plafond (1 bus)',
    '<strong>Arbeidsraming:</strong> 10,4 uur voor de wanden en 3,6 uur voor het plafond, inclusief voorbereiding',
  ])}
<p>Dat zijn de uitgangspunten van de app: 0,1 liter verf per m² per laag, 0,15 liter voorstrijk per m² en 0,3 uur per m². Alle drie pas je per vlak aan op jouw verf, jouw ondergrond en jouw tempo. Het blijft een raming: lees het productblad van de verf en kijk naar de ondergrond voordat je de offerte verstuurt.</p>
<h2>Kleuren per wand op de offerte</h2>
<p>Voor de klant is een schilderofferte pas duidelijk als hij ziet wat er waar komt. In de schilderplattegrond geef je elke wand een kleur: een code uit een kleurenwaaier (zoals RAL, NCS of de collecties van Sikkens, Flexa en Sigma) of een eigen naam. Die kleur verschijnt bij het onderdeel in de offerte en in de materiaallijst. Kleuren op een scherm zijn een benadering; de app zegt dat ook, en adviseert om altijd met een fysieke waaier of proefvlak te controleren.</p>
<h2>9% of 21% btw op schilderwerk</h2>
<p>Voor schilderwerk aan een woning die langer dan twee jaar in gebruik is, geldt onder voorwaarden het lage btw-tarief van 9%. Maatklaar zet dat nooit zomaar voor je aan: het tarief staat standaard op 21% en gaat pas naar 9% nadat je twee dingen hebt bevestigd (het gaat om een permanente woning en de woning is ouder dan twee jaar). Je kunt het per vlak terugzetten, en werk dat niet onder de regeling valt, zoals het vervangen van kozijnonderdelen, blijft op 21%. Staan beide tarieven op één offerte, dan staat het tarief per regel vermeld. Twijfel je? Controleer de voorwaarden bij de Belastingdienst; de app geeft geen fiscale garantie.</p>
<h2>Zo maak je een schilderwerk offerte met Maatklaar</h2>
${stappenLijst(stappen)}
<h2>Binnen en buiten, hout en muur</h2>
<p>Je kunt kiezen of het werk binnen of buiten plaatsvindt, en naast wanden en plafond ook houtwerk of overig werk als eigen onderdeel opnemen. Overig werk, zoals arbeid die niet onder de lage btw-regeling valt, staat standaard op 21%. Lees ook hoe je een <a href="@/stucwerk-offerte-maken/">stucwerk offerte</a> opbouwt als de wanden eerst gestuct moeten worden.</p>
<h2>Meerwerk en afspraken</h2>
<p>Blijkt tijdens het schilderen dat de ondergrond slechter is dan gedacht? Leg het vast met een <a href="@/meerwerkbon-maken/">meerwerkbon</a> die de klant digitaal aftekent, en lees hoe je de offerte netjes <a href="@/offerte-digitaal-ondertekenen/">digitaal laat ondertekenen</a>. Meer over de app zelf vind je op <a href="@/gratis-offerte-app/">gratis offerte-app voor aannemers</a>, of begin op de <a href="@/">homepage van Maatklaar</a>.</p>
<h2>Gratis, zonder betaalgegevens</h2>
<p>Maatklaar is op dit moment gratis te gebruiken met alle functies. Je begint direct in je browser, zonder installatie en zonder betaalgegevens. Maatklaar is geen boekhoudpakket; het is gemaakt om sneller van opmeten naar een getekend akkoord te gaan.</p>`,
  faq: [
    ['Hoe maak ik een schilderwerk offerte?', 'Meet de ruimtes op, bepaal per wand en plafond het netto oppervlak, kies het aantal lagen en de voorbereiding, bereken de verf en uren en zet er je eigen uurtarief en btw-tarief bij. In Maatklaar doe je dat in een schilderproject, waarna je de offerte als link of PDF verstuurt.'],
    ['Hoeveel verf heb ik nodig voor een kamer?', 'Dat hangt af van het oppervlak, het aantal lagen en de verf. De app rekent standaard met 0,1 liter per m² per laag en toont het resultaat in bussen; je past het verbruik aan naar het productblad van jouw verf.'],
    ['Kan ik per wand een andere kleur opgeven?', 'Ja. In de schilderplattegrond geef je elke wand een kleurcode of een eigen naam. De kleur komt terug in de offerte en de materiaallijst.'],
    ['Welk btw-tarief gebruikt de app voor schilderwerk?', 'Standaard 21%. Het lage tarief van 9% gebruik je alleen na bevestiging dat het om een permanente woning gaat die ouder is dan twee jaar. Je kunt het per vlak terugzetten.'],
    ['Kan ik ook buitenschilderwerk en houtwerk offreren?', 'Ja. Je kiest binnen of buiten en voegt houtwerk of overig werk als apart onderdeel toe, met een eigen oppervlak, verbruik en uren.'],
    ['Heb ik een account nodig?', 'Nee. Je opent maatklaar.nl en begint meteen; je projecten blijven standaard op je eigen apparaat. Een gratis account is optioneel.'],
    ['Klopt de berekening altijd?', 'Nee, het is een raming op basis van jouw maten en normen. Controleer de ondergrond, het productblad en de aannames voordat je de offerte verstuurt.'],
  ],
  links: [
    ['Lees ook', [
      ['stucwerk-offerte-maken/', 'Stucwerk offerte maken'],
      ['offerte-voorbeeld-aannemer/', 'Offerte voorbeeld voor aannemers'],
      ['offerte-digitaal-ondertekenen/', 'Offerte digitaal ondertekenen'],
      ['meerwerkbon-maken/', 'Meerwerkbon maken'],
      ['gratis-offerte-app/', 'Gratis offerte-app voor aannemers'],
    ]],
    ['Per regio', [['offerte-maken/', 'Alle provincies en steden']]],
  ],
})
