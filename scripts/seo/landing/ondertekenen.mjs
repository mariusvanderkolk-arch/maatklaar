import { landing, lijst, stappenLijst } from './basis.mjs'

const STAPPEN = [
  ['Maak de offerte klaar', 'Werk de offerte in Maatklaar af en controleer de regels, het btw-tarief en de aannames.'],
  ['Deel de tekenlink', 'Tik op delen via WhatsApp of e-mail. Je verstuurt een link, geen bijlage, zodat er één actuele versie van de offerte bestaat.'],
  ['De klant leest en tekent', 'De klant opent de link op zijn telefoon, leest de offerte, vult zijn naam in, zet een vinkje bij het akkoord en tekent met zijn vinger op het scherm.'],
  ['Zie of de offerte is bekeken en getekend', 'In de app zie je of de klant de offerte heeft geopend en, na het tekenen, wie er wanneer heeft getekend, met de handtekening erbij.'],
  ['Ga door met facturen', 'Na het tekenen maak je vanuit dezelfde offerte een factuur, in één keer of in termijnen.'],
]

export const ondertekenenPagina = () => landing({
  pad: 'offerte-digitaal-ondertekenen/',
  kort: 'Offerte digitaal ondertekenen',
  titel: 'Offerte digitaal ondertekenen: zo laat je klant tekenen | Maatklaar',
  meta: 'Offerte digitaal ondertekenen op de telefoon van je klant: link via WhatsApp, naam en handtekening vastgelegd, geen account nodig. Gratis voor aannemers.',
  h1: 'Offerte digitaal ondertekenen: zo laat je je klant tekenen',
  stappenNaam: 'Een offerte digitaal laten ondertekenen met Maatklaar',
  stappen: STAPPEN,
  functies: ['Tekenlink via WhatsApp of e-mail', 'Handtekening met vinger op de telefoon', 'Naam en tijdstip vastgelegd', 'Link intrekken', 'Meerwerk digitaal laten tekenen', 'Factuur vanuit de getekende offerte'],
  lead: '<strong>Een offerte digitaal laten ondertekenen</strong> bespaart je het uitprinten, tekenen, inscannen en terugsturen. Je klant leest de offerte op zijn telefoon en zet er met zijn vinger zijn handtekening onder, en jij ziet in je app wie er wanneer heeft getekend. Maatklaar is een gratis offerte-app voor aannemers en vakmensen met digitaal tekenen ingebouwd: de klant heeft geen account en geen app nodig, alleen de link.',
  inhoud: (stappen) => `<h2>Waarom digitaal tekenen?</h2>
<p>Een offerte die pas na dagen terugkomt, is een offerte die je misschien kwijtraakt. Een foto van een handtekening, een duimpje in WhatsApp of een mail met “akkoord” is lastig terug te vinden en nog moeilijker te bewijzen als er later vragen komen. Digitaal tekenen lost drie dingen op:</p>
${lijst([
    '<strong>Snelheid.</strong> De klant tekent op het moment dat hij de offerte leest, op zijn eigen telefoon, in plaats van een paar dagen later.',
    '<strong>Eén versie.</strong> Je deelt een link naar een vaste versie van de offerte. Je klant tekent precies wat jij hebt verstuurd.',
    '<strong>Vastlegging.</strong> De naam, de handtekening en het tijdstip staan bij die versie van de offerte, en je ziet ze terug in de app.',
  ])}
<h2>Zo werkt het in Maatklaar</h2>
${stappenLijst(stappen)}
<p>De klant hoeft niets te installeren en geen account aan te maken. De tekenpagina is gemaakt voor een telefoon, met een groot vlak om te tekenen en een duidelijke knop “Tekenen en akkoord geven”. Tekenen kan één keer; daarna staat de offerte vast als getekend.</p>
<h2>Wat legt Maatklaar vast?</h2>
${lijst([
    'De <strong>naam</strong> die de klant invult.',
    'De <strong>handtekening</strong> zoals de klant die op het scherm zet.',
    'Het <strong>tijdstip</strong> van tekenen.',
    'De <strong>versie</strong> van de offerte waar de handtekening bij hoort. Pas je de offerte daarna aan, dan laat de app zien dat de handtekening bij de eerder gedeelde versie hoort, en deel je een nieuwe tekenlink.',
  ])}
<p>Ook zie je of en wanneer de klant de offerte voor het eerst heeft geopend. Dat is handig om te weten of je klant echt heeft gekeken of dat je een herinnering moet sturen.</p>
<h2>Herinnering sturen, link intrekken, meerwerk tekenen</h2>
<p>Is de offerte na een paar dagen nog niet getekend, dan stelt de app een vriendelijke herinnering voor via WhatsApp. Je ziet het bericht eerst en verstuurt het zelf; er wordt niets automatisch gestuurd. Heb je een fout gemaakt of wil je niet meer dat de offerte wordt getekend? Dan trek je de link in, waarna de klant een melding ziet dat hij een nieuwe link moet vragen. Links verlopen vanzelf, 90 dagen na delen. Dezelfde werkwijze gebruik je voor een <a href="@/meerwerkbon-maken/">meerwerkbon</a>: de klant tekent apart voor het extra werk, zodat je niet hoeft te discussiëren als de klus eenmaal loopt. Ook een opleverrapport met restpunten kunnen jij en je klant samen tekenen.</p>
<h2>Na het tekenen: factureren</h2>
<p>Zodra de offerte is getekend, maak je met een tik een factuur, in één keer of in termijnen die samen 100% zijn, bijvoorbeeld een aanbetaling en een restbedrag. Getekend meerwerk komt als extra regels op de factuur. Zo hoef je niets over te typen. Lees ook <a href="@/e-facturatie-aannemers-2030/">e-facturatie voor aannemers vanaf 2030</a> om te zien wat er op je afkomt.</p>
<h2>Als digitaal tekenen even niet beschikbaar is</h2>
<p>Zonder verbinding of als de tekenservice niet werkt, deelt de app een gewone offerte-link. De klant opent die, vult zijn naam in, vinkt akkoord aan en maakt een bericht aan jou dat hij zelf verstuurt via WhatsApp of e-mail. Dat is minder sterk dan een handtekening, maar je blijft niet met lege handen staan.</p>
<h2>Wat digitaal tekenen in Maatklaar niet is</h2>
<p>Het is een eenvoudige digitale handtekening: een naam, een tekening en een tijdstip. Het is geen gekwalificeerde elektronische handtekening en de app controleert niet wie er aan de andere kant van het scherm zit. Voor de meeste klussen aan huis is dat in de praktijk genoeg, maar heb je twijfel, bijvoorbeeld bij een grote opdracht, laat dan je algemene voorwaarden en je werkwijze controleren door een jurist of je branchevereniging. Dit is geen juridisch advies.</p>
<h2>Tips om vaker een getekende offerte terug te krijgen</h2>
${lijst([
    'Stuur de link direct na je bezoek, terwijl de klus nog vers in het geheugen zit. Hoe je dat netjes doet, staat in <a href="@/offerte-maken-via-whatsapp/">offerte maken en versturen via WhatsApp</a>.',
    'Zet de aannames en wat niet is inbegrepen er duidelijk op, zodat de klant weet waarvoor hij tekent. Een voorbeeld staat op <a href="@/offerte-voorbeeld-aannemer/">offerte voorbeeld voor aannemers</a>.',
    'Gebruik een plattegrond of schets. Een klant tekent sneller voor iets wat hij kan zien, bijvoorbeeld bij een <a href="@/badkamer-offerte-maken-app/">badkamer offerte</a>.',
    'Stel een realistische geldigheid in en reageer op vragen binnen een dag.',
  ])}
<h2>Gratis, zonder betaalgegevens</h2>
<p>Digitaal tekenen hoort bij de functies die in Maatklaar op dit moment gratis zijn. Je begint direct in je browser. Meer over de app lees je op <a href="@/gratis-offerte-app/">gratis offerte-app voor aannemers</a> en op de <a href="@/">homepage</a>.</p>`,
  faq: [
    ['Hoe laat ik een klant een offerte digitaal ondertekenen?', 'Je maakt de offerte in Maatklaar en deelt een tekenlink via WhatsApp of e-mail. De klant opent de link op zijn telefoon, vult zijn naam in, tekent met zijn vinger en geeft akkoord.'],
    ['Heeft mijn klant een account of app nodig om te tekenen?', 'Nee. De klant opent alleen de link in de browser van zijn telefoon.'],
    ['Wat wordt er vastgelegd als de klant tekent?', 'De naam, de handtekening en het tijdstip, bij de versie van de offerte die je hebt gedeeld. Jij ziet ze terug in de app.'],
    ['Wat gebeurt er als ik de offerte aanpas na het delen?', 'De handtekening hoort bij de versie die is gedeeld. Na een wijziging deel je een nieuwe tekenlink, zodat de klant tekent voor de actuele offerte.'],
    ['Kan ik een tekenlink intrekken?', 'Ja. Daarna kan de klant de offerte niet meer openen of tekenen en ziet hij dat hij een nieuwe link moet vragen. Je kunt daarna opnieuw delen.'],
    ['Is dit een juridisch geldige handtekening?', 'Het is een eenvoudige digitale handtekening met naam, tekening en tijdstip, geen gekwalificeerde elektronische handtekening. Laat je voorwaarden en werkwijze controleren door een jurist als je zekerheid wilt. Dit is geen juridisch advies.'],
    ['Kan de klant ook meerwerk digitaal tekenen?', 'Ja. Een meerwerkbon werkt op dezelfde manier: de klant tekent apart voor het extra werk.'],
  ],
  links: [
    ['Lees ook', [
      ['offerte-maken-via-whatsapp/', 'Offerte via WhatsApp'],
      ['offerte-voorbeeld-aannemer/', 'Offerte voorbeeld voor aannemers'],
      ['meerwerkbon-maken/', 'Meerwerkbon maken'],
      ['e-facturatie-aannemers-2030/', 'E-facturatie vanaf 2030'],
      ['gratis-offerte-app/', 'Gratis offerte-app voor aannemers'],
    ]],
    ['Per regio', [['offerte-maken/', 'Alle provincies en steden']]],
  ],
})
