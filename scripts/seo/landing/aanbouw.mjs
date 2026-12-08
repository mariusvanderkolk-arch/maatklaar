import { landing, lijst, stappenLijst } from './basis.mjs'

const STAPPEN = [
  ['Start een aanbouwproject', 'Open maatklaar.nl, kies Nieuw project en dan Aanbouw. Je hebt geen account nodig. De checklist voor casco, dak, kozijnen en afwerking staat klaar.'],
  ['Geef de binnenmaten op', 'Vul lengte, breedte en hoogte van de aanbouw in. De lengte staat tegen de bestaande gevel. Geef kozijnen, deuren en eventueel overstek en een doorbraak op.'],
  ['Vink de werkzaamheden aan', 'Kies uit grondwerk, fundering, gevels, isolatie, dak, hemelwaterafvoer, kozijnen, doorbraak en afwerking zoals stucwerk, sauswerk of behang.'],
  ['Controleer de hoeveelheden', 'De app toont per post de hoeveelheid in m², m¹ of stuks, met de berekening erbij. Zet er je eigen prijzen en uurtarief bij.'],
  ['Stuur de offerte', 'Verstuur de offerte als link of PDF. Je klant leest hem op zijn telefoon en tekent digitaal.'],
]

export const aanbouwPagina = () => landing({
  pad: 'aanbouw-offerte-maken/',
  kort: 'Aanbouw offerte maken',
  titel: 'Aanbouw offerte maken: casco, dak en kozijnen | Maatklaar',
  meta: 'Aanbouw offerte maken met een gratis app: hoeveelheden voor grondwerk, fundering, gevels, isolatie, dak en kozijnen uit je maten. Met rekenvoorbeeld.',
  h1: 'Aanbouw offerte maken: casco-hoeveelheden uit je maten',
  stappenNaam: 'Een aanbouw offerte maken met Maatklaar',
  stappen: STAPPEN,
  functies: ['Aanbouwproject met casco-checklist', 'Grondwerk, fundering, gevels en dak uit de maten', 'Isolatie, kozijnen en hemelwaterafvoer', 'Afwerking met stucwerk, sauswerk en behang', 'Eigen prijzen en uurtarief', 'Offerte als link of PDF'],
  lead: '<strong>Een aanbouw offerte maken</strong> begint met hoeveelheden: hoeveel m² grond, hoeveel meter fundering, hoeveel m² gevel en dak? Wie die getallen uit de maten van de aanbouw kan halen, heeft een onderbouwde basis voor zijn prijs. Maatklaar is een gratis offerte-app voor aannemers met een eigen projecttype voor een aanbouw of uitbouw aan de achtergevel. De app rekent de casco-hoeveelheden uit de binnenmaten uit, en jij zet er je eigen prijzen en uren bij.',
  inhoud: (stappen) => `<h2>Wat zit er in een aanbouw offerte?</h2>
<p>Een aanbouw is geen badkamer: de offerte beslaat de hele keten van grond tot dakrand, en de afwerking binnen. Posten die in Maatklaar terugkomen:</p>
${lijst([
    '<strong>Grondwerk.</strong> Ontgraven, aanvullen en verdichten, gerekend per m² vloer.',
    '<strong>Fundering en vloer.</strong> Strokenfundering langs de nieuwe gevels, in meters, en de begane-grondvloer in m².',
    '<strong>Gevels.</strong> De nieuwe buitenmuren in netto m², dus na aftrek van kozijnen en deuren.',
    '<strong>Isolatie.</strong> Spouwisolatie in de gevels en isolatie op het dak.',
    '<strong>Plat dak en daktrim.</strong> Het dakvlak, eventueel met overstek aan de drie vrije zijden, en de afwerking van de dakrand.',
    '<strong>Hemelwaterafvoer.</strong> De aansluiting op het riool.',
    '<strong>Kozijnen en schuifpui.</strong> Ramen en deuren in stuks en m².',
    '<strong>Doorbraak in de bestaande gevel.</strong> De opening naar het huis, in meters.',
    '<strong>Afwerking en installaties.</strong> Dekvloer, elektra, vloerverwarming, tegel- of klikvloer, stucwerk, sauswerk en behang.',
  ])}
<h2>Zo rekent Maatklaar het casco uit</h2>
<p>De maten van de aanbouw zijn binnenmaten, met één lange zijde (de lengte) tegen de bestaande gevel. De drie nieuwe gevels zijn dan de lengte plus tweemaal de breedte. De app rekent de gevel uit als die lengte maal de hoogte, minus de kozijnen die je opgeeft. Het dakvlak volgt uit lengte en breedte en, als je een overstek opgeeft, uit het overstek aan de drie vrije zijden. De fundering loopt langs dezelfde drie gevels. Voor de doorbraak geef je zelf de lengte van de opening op.</p>
<h2>Rekenvoorbeeld: een aanbouw van 4 × 3 meter</h2>
<p>Met de standaardinstellingen rekent de app voor een aanbouw van 4 × 3 m, 2,7 m hoog, zonder overstek en met een deur van 0,83 × 2,11 m in de nieuwe gevel, het volgende uit:</p>
${lijst([
    '<strong>Grondwerk en vloer:</strong> 12 m²',
    '<strong>Fundering:</strong> 10 m¹ (4 + 2 × 3 m)',
    '<strong>Gevels (netto):</strong> 25,3 m² (10 m maal 2,7 m, minus 1,75 m² voor de deur)',
    '<strong>Spouwisolatie:</strong> 25,3 m², <strong>dakisolatie:</strong> 12 m²',
    '<strong>Plat dak:</strong> 12 m², <strong>daktrim:</strong> 10 m¹',
    '<strong>Kozijnen:</strong> 1,75 m²',
    '<strong>Hemelwaterafvoer:</strong> 1 stuk',
  ])}
<p>Dit is een rekenvoorbeeld met instelbare uitgangspunten. Het zijn hoeveelheden zonder snijverlies, en elke regel toont de berekening zodat je kunt zien waar het getal vandaan komt. Pas hoeveelheden en prijzen aan op jouw project en je eigen aanpak.</p>
<h2>Wat de app niet voor je doet</h2>
<p>Dit is belangrijk om eerlijk te zeggen: Maatklaar is geen constructeur en geen tekenpakket. De app doet <strong>geen sterkte- of constructieberekening</strong>. De fundering, de vloeroverspanning en de ligger in de doorbraak laat je altijd bepalen door de constructeur, en de app zegt dat ook bij de betreffende regels. Ook vergunning, grondonderzoek en palen of slappe grond zitten niet in de berekening. Een aanbouw offerte met Maatklaar is dus een gedegen begroting van hoeveelheden en uren, en geen bouwplan. Laat constructie en vergunning vastleggen volgens de eisen van de gemeente en je eigen voorwaarden.</p>
<h2>Zo maak je een aanbouw offerte met Maatklaar</h2>
${stappenLijst(stappen)}
<h2>Vergeet je niets?</h2>
<p>Bij een aanbouw let de app mee op posten die vaak ontbreken: grondwerk, hemelwaterafvoer, de doorbraak in de bestaande gevel, isolatie en de extra groepen elektra. Staan ze niet in je offerte, dan krijg je een melding waarin je ze met één tik toevoegt of aangeeft dat ze niet nodig zijn. Zet ook in de aannames wat je niet doet, bijvoorbeeld tuinaanleg, keukenmontage of werk dat door een andere partij wordt uitgevoerd.</p>
<h2>Afwerking binnen</h2>
<p>De binnenkant van een aanbouw bestaat uit stucwerk, sauswerk of behang, een vloer en elektra. Hoe je het stucwerk uitrekent, lees je op <a href="@/stucwerk-offerte-maken/">stucwerk offerte maken</a>, en het sauswerk op <a href="@/schilderwerk-offerte-maken/">schilderwerk offerte maken</a>. Kies je een tegelvloer, dan staat de berekening van dozen, lijm en voeg op <a href="@/tegels-berekenen/">tegels berekenen</a>, en voor laminaat of PVC op <a href="@/vloer-leggen-offerte/">vloer leggen offerte maken</a>.</p>
<h2>Van offerte naar getekende opdracht</h2>
<p>Voor een grotere klus is een duidelijke offerte extra belangrijk. Zet de aannames, de planning en de betaalafspraken erin, en laat de klant digitaal tekenen: hoe dat werkt, staat op <a href="@/offerte-digitaal-ondertekenen/">offerte digitaal ondertekenen</a>. Verandert er tijdens de bouw iets, leg het dan vast met een <a href="@/meerwerkbon-maken/">meerwerkbon</a>. Bouw je meerdere onderdelen, dan helpt <a href="@/verbouwing-calculatie/">verbouwing calculatie</a> en <a href="@/totaalrenovatie-offerte/">totaalrenovatie-offerte opbouwen</a>. Een overzicht van de app staat op <a href="@/gratis-offerte-app/">gratis offerte-app voor aannemers</a> en op de <a href="@/">homepage</a>.</p>
<h2>Gratis, zonder betaalgegevens</h2>
<p>Voor Maatklaar betaal je op dit moment niets, ook niet voor het aanbouwproject. Het werkt in de browser, zonder installatie.</p>`,
  faq: [
    ['Hoe maak ik een offerte voor een aanbouw?', 'Geef de binnenmaten van de aanbouw op, kies de werkzaamheden en laat de hoeveelheden uitrekenen: grondwerk, fundering, gevels, isolatie, dak en kozijnen. Zet je eigen prijzen en uren erbij en stuur de offerte naar je klant.'],
    ['Rekent de app de fundering en de ligger door?', 'Nee. Maatklaar rekent hoeveelheden uit, maar doet geen constructieberekening. Fundering, vloeroverspanning en de ligger in de doorbraak bepaalt altijd de constructeur.'],
    ['Welke posten rekent de app voor een aanbouw uit?', 'Grondwerk, fundering, begane-grondvloer, gevels, spouw- en dakisolatie, plat dak met daktrim, hemelwaterafvoer, kozijnen en een doorbraak in de bestaande gevel, plus afwerking zoals stucwerk, sauswerk en behang.'],
    ['Kan ik een overstek van het dak opgeven?', 'Ja. Je kunt een overstek opgeven aan de drie vrije zijden, tot maximaal 1 meter. Het dakvlak en de daktrim rekenen daarmee mee.'],
    ['Kan ik met mijn eigen prijzen werken?', 'Ja. Je stelt je eigen prijzen en uurtarief in, en de app rekent daarmee.'],
    ['Heb ik een account nodig?', 'Nee. Je begint zonder inlog, en je gegevens blijven standaard op je eigen apparaat. Een gratis account is optioneel.'],
  ],
  links: [
    ['Lees ook', [
      ['stucwerk-offerte-maken/', 'Stucwerk offerte maken'],
      ['schilderwerk-offerte-maken/', 'Schilderwerk offerte maken'],
      ['verbouwing-calculatie/', 'Verbouwing calculatie'],
      ['totaalrenovatie-offerte/', 'Totaalrenovatie-offerte opbouwen'],
      ['offerte-digitaal-ondertekenen/', 'Offerte digitaal ondertekenen'],
      ['gratis-offerte-app/', 'Gratis offerte-app voor aannemers'],
    ]],
    ['Per regio', [['offerte-maken/', 'Alle provincies en steden']]],
  ],
})
