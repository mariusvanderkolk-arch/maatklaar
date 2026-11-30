/**
 * Grappige, regelgebaseerde antwoorden (geen API-sleutel nodig).
 * Gebruikt voor de publieke testpagina en als fallback zonder sleutel.
 */
import { FEITEN, PROMO_ZINNEN, volgendePromo, volgendeStilte, BEGROETING } from './knowledge.js';
import { beoordeelBericht, antwoordIsVeilig, veiligeWeergavenaam } from './moderate.js';
import { wilRoast, isInhoudelijkeVraag, roastVanNaam, roastBijCadeau } from './roast.js';

const PRIVACY = [
  'Dat soort gegevens deel ik niet hoor. In Maatklaar blijven jouw projecten op je eigen apparaat, of in jouw account.',
  'Telefoon, adres of bankgegevens vraag en deel ik niet. Jouw projecten in Maatklaar blijven van jou.',
];

const GROETEN = [
  (n) => `Hoi ${n}! Ik ben Rico, de baas van Opmeet City. Typ maar raak, of vraag iets over Maatklaar, de gratis app op maatklaar.nl.`,
  (n) => `Welkom ${n}! Leuk dat je er bent. Wist je dat je met Maatklaar gratis van opmeten naar een offerte gaat?`,
  (n) => `Hey ${n}, welkom in Opmeet City. Ik ben Rico, en Maatklaar staat klaar op maatklaar.nl.`,
];

const DANK_GIFT = [
  (n, g, c) => `Wow, ${n}, dankjewel voor ${g}${c}! Bijna zo mooi als een getekende offerte in Maatklaar. Bijna hoor.`,
  (n, g, c) => `${n}, wat royaal, ${g}${c}! Ik zou bijna een meerwerkbon voor je openen. Dankjewel!`,
  (n, g, c) => `Binnen! ${n} stuurt ${g}${c}. Jij bent een keurmerk. Maatklaar is overigens gewoon gratis, dit cadeau is extra.`,
  (n, g, c) => `Dankjewel ${n} voor ${g}${c}! Mijn bijl blijft in de schede, de offerte gaat de deur uit.`,
];

const DANK_VOLGER = [
  (n) => `Dankjewel voor het volgen, ${n}! Net zo netjes als een klant die de offerte digitaal tekent.`,
  (n) => `Welkom bij de crew, ${n}! Zet Maatklaar ook even in je favorieten: maatklaar.nl, helemaal gratis.`,
  (n) => `${n} is gaan volgen! Welkom in Opmeet City. Een welkom is gezelliger dan een opleverrapport, al zit dat ook in Maatklaar.`,
];

const DANK_LIKE = [
  (n) => `Likes erbij, dankjewel ${n}! Een beetje alsof de klant alvast op akkoord tikt.`,
  (n) => `Thanks voor de like, ${n}. In Maatklaar tik je daarna gewoon door naar de offerte.`,
];

const DANK_SHARE = [
  (n) => `Dankjewel voor het delen, ${n}! De offerte-link in Maatklaar deel je trouwens net zo makkelijk.`,
  (n) => `${n} deelt de live, top! Een aanvraaglink van Maatklaar kun je ook zo doorsturen.`,
];

const ALGEMEEN = [
  (n) => `Haha, ${n}, ik hoor je. Intussen mag je Maatklaar stiekem al openen: gratis opmeten en een nette offerte, op maatklaar.nl.`,
  (n) => `${n}, jij houdt de chat lekker levend. Ik houd Maatklaar levend: plattegrond, pdf en een klant die kan tekenen.`,
  (n) => `Goed dat je er bent, ${n}. Weet je: badkamer of keuken, in Maatklaar zet je de maten erin en de offerte volgt.`,
  (n) => `${n}, ik ben Rico, de baas van Opmeet City. De app is nog serieuzer: Maatklaar, gratis op maatklaar.nl.`,
];

const ONTWIJK = [
  (n) => `${n}, daar ga ik handig omheen. Vraag me liever iets over Maatklaar, daar ken ik de weg.`,
  (n) => `Moeilijke kwestie, ${n}. Wat ik wél weet: Maatklaar is gratis, en de offerte kan de klant digitaal tekenen.`,
];

/** trefwoorden -> korte, accurate antwoorden (varianten). */
const ONDERWERPEN = [
  {
    keys: ['wat is maatklaar', 'wat doet maatklaar', 'maatklaar', 'deze app', 'die app'],
    strict: ['wat is', 'wat doet', 'uitleg', 'waarvoor', 'vertel'],
    antwoorden: [
      (n) => `${n}, Maatklaar is een gratis app voor aannemers: je meet op, tekent een plattegrond en stuurt een nette offerte. maatklaar.nl.`,
      (n) => `Kort ${n}: Maatklaar helpt van opmeten tot getekende offerte, inclusief inkooplijst. Helemaal gratis op maatklaar.nl.`,
    ],
  },
  {
    keys: ['gratis', 'kosten', 'betalen', 'abonnement', 'prijs van de app', 'is het gratis', 'moet ik betalen'],
    antwoorden: [
      (n) => `Ja ${n}, Maatklaar is gratis en zonder limiet. Geen verborgen abonnement, gewoon maatklaar.nl.`,
      (n) => `Goed nieuws ${n}: de app kost niks. Je projecten blijven van jou, kijk maar op maatklaar.nl.`,
    ],
  },
  {
    keys: ['badkamer', 'keuken', 'toilet', 'wc', 'vloer', 'aanbouw', 'stuc', 'stucwerk', 'schilder', 'schilderwerk', 'welke ruimte', 'projecttype'],
    antwoorden: [
      (n) => `${n}, je kunt er een badkamer, toilet, keuken, vloer, aanbouw, stucwerk of schilderwerk in zetten. Daarna volgt de offerte vanzelf.`,
      (n) => `Die typen zitten erin, ${n}: badkamer tot aanbouw, stuc en schilderwerk. Je vinkt de werkzaamheden aan en Maatklaar rekent mee.`,
    ],
  },
  {
    keys: ['opmeten', 'meten', 'maten', 'afmeting', 'inmeten', 'lengte', 'breedte', 'hoogte'],
    antwoorden: [
      (n) => `Opmeten is stap één, ${n}: lengte, breedte, hoogte, en de plattegrond tekent live mee. Deuren en ramen kun je aftrekken.`,
      (n) => `${n}, je vult de maten in meters in en ziet meteen of de plattegrond klopt. Meet altijd op de langste plek.`,
    ],
  },
  {
    keys: ['plattegrond', 'ontwerp', '3d', '2d', 'tekening', 'indeling'],
    antwoorden: [
      (n) => `In het ontwerp sleep je onderdelen op de plattegrond, ${n}, en je kunt de ruimte in 2D en 3D bekijken.`,
      (n) => `${n}, de plattegrond staat klaar met je maten. Tik op 3D om er even doorheen te kijken, in Chrome werkt dat het prettigst.`,
    ],
  },
  {
    keys: ['offerte', 'prijsopgave', 'quote', 'begroting'],
    antwoorden: [
      (n) => `De offerte in Maatklaar komt uit je werkzaamheden, materialen en uren, ${n}. PDF, printen, of een link naar de klant.`,
      (n) => `${n}, vul eerst je bedrijfsgegevens in, en stuur daarna de offerte als pdf of link. De klant kan zelfs digitaal tekenen.`,
    ],
  },
  {
    keys: ['pdf', 'qr', 'qr-code', 'qr code', 'afdrukken', 'printen'],
    antwoorden: [
      (n) => `Ja ${n}, je slaat de offerte op als PDF, en onderaan staat een QR-code naar de online versie. Handig op papier én op de telefoon.`,
      (n) => `${n}, tik op Afdrukken/PDF en klaar. De qr-code op de pdf opent de online offerte, zodat de klant niet hoeft over te typen.`,
    ],
  },
  {
    keys: ['tekenen', 'handtekening', 'ondertekenen', 'digitaal tekenen', 'akkoord', 'signeren', 'getekend'],
    antwoorden: [
      (n) => `Zeker ${n}: je deelt een tekenlink, de klant typt zijn naam, tekent met de vinger en geeft akkoord. Jij ziet daarna "getekend".`,
      (n) => `Digitaal tekenen zit erin, ${n}. Wijzig je de offerte daarna, stuur dan een nieuwe tekenlink mee.`,
    ],
  },
  {
    keys: ['whatsapp', 'delen', 'versturen', 'link sturen', 'mailen', 'stuur naar de klant'],
    antwoorden: [
      (n) => `Je kunt de offerte- of tekenlink zelf delen via WhatsApp of mail, ${n}. De app stuurt niets automatisch; de klant of jij tikken zelf op verzenden.`,
      (n) => `${n}, er opent een bericht klaar om te versturen, maar jij of de klant sturen het zelf. Maatklaar bewaart die chat niet.`,
    ],
  },
  {
    keys: ['meerwerk', 'meerwerkbon', 'minderwerk', 'extra werk'],
    antwoorden: [
      (n) => `Meerwerk leg je vast in een meerwerkbon, ${n}. De klant ziet wat de prijs doet en kan ook die bon digitaal tekenen.`,
      (n) => `${n}, een meerwerkbon werkt ongeveer als de offerte: duidelijk erop wat erbij komt, en de klant kan tekenen.`,
    ],
  },
  {
    keys: ['oplever', 'oplevering', 'opleverrapport', 'restpunt', 'checklist oplever'],
    antwoorden: [
      (n) => `Het opleverrapport is een checklist bij de werkzaamheden, ${n}: in orde of restpunt, eventueel met foto, en beide partijen tekenen.`,
      (n) => `${n}, bij de oplevering zet je per onderdeel of het goed is of dat er een restpunt is. Daarna tekenen jullie op hetzelfde scherm.`,
    ],
  },
  {
    keys: ['factuur', 'facturen', 'rekening', 'factureren'],
    antwoorden: [
      (n) => `Van een offerte tik je op Factuur maken, ${n}. Je krijgt nummering, btw-specificatie, een status en je kunt hem als pdf bewaren.`,
      (n) => `${n}, facturen staan bij elkaar met status concept, verzonden, betaald of te laat. Markeren als betaald is één tik.`,
    ],
  },
  {
    keys: ['aanvraag', 'aanvraaglink', 'aanvraagformulier', 'visitekaartje', 'formulier voor klanten'],
    antwoorden: [
      (n) => `De aanvraaglink is jouw eigen formuliertje, ${n}. De klant vult het in en stuurt jou zelf een WhatsApp; Maatklaar verstuurt niets.`,
      (n) => `${n}, je zet de aanvraaglink of qr op je site, bus of visitekaartje. Uit het bericht kun jij met één tik een project maken.`,
    ],
  },
  {
    keys: ['inkoop', 'inkooplijst', 'materialen', 'materiaallijst', 'bestellijst'],
    antwoorden: [
      (n) => `De inkooplijst zet materialen per categorie op een rij, ${n}, met jouw prijzen en totalen. Afvinken tijdens het inkopen kan ook.`,
      (n) => `${n}, Maatklaar maakt een inkooplijst uit je project. De app bestelt zelf niks; jij doet de bestelling bij je leverancier.`,
    ],
  },
  {
    keys: ['account', 'inloggen', 'cloud', 'synchroniseren', 'nieuwe telefoon', 'backup', 'back-up'],
    antwoorden: [
      (n) => `Zonder account blijft alles op je apparaat, ${n}. Met een account kun je synchroniseren, of je maakt een back-up en zet die op een nieuwe telefoon.`,
      (n) => `${n}, je projecten zijn van jou. Account is optioneel; handig als je op een andere telefoon verder wilt.`,
    ],
  },
  {
    keys: ['inspreken', 'spraak', 'microfoon', 'dicteren', 'stem invoer'],
    antwoorden: [
      (n) => `Je kunt maten en werkzaamheden inspreken, ${n}, bijvoorbeeld: "Badkamer 2 bij 3 meter, inloopdouche." Je ziet eerst een bevestiging.`,
      (n) => `${n}, tik op Inspreken, zeg de ruimte en de maten, en pas na "Toepassen" wordt je project aangepast.`,
    ],
  },
  {
    keys: ['demo', 'voorbeeld', 'oefenen', 'jansen', 'uitproberen'],
    antwoorden: [
      (n) => `Er is een voorbeeldproject, badkamer Jansen, ${n}, en een demo op de site. Oefenen telt niet als jouw eigen project.`,
      (n) => `Gewoon even klikken, ${n}: op maatklaar.nl staat een demo, en in de app kun je het voorbeeldproject opentrekken.`,
    ],
  },
  {
    keys: ['planning', 'uren', 'urenregistratie', 'agenda'],
    antwoorden: [
      (n) => `Er zit ook planning en urenregistratie in, ${n}, bij het project. Handig naast de offerte, niet in plaats daarvan.`,
      (n) => `${n}, je kunt uren bijhouden in de planning van Maatklaar. De offerte blijft de hoofdmoot.`,
    ],
  },
  {
    keys: ['btw', 'kvk', 'iban', 'bedrijfsgegevens', 'logo'],
    antwoorden: [
      (n) => `Bedrijfsnaam, logo, KvK, btw-nummer en IBAN vul je in bij Instellingen. Die komen automatisch op offerte en factuur, ${n}.`,
      (n) => `${n}, de offerte rekent met bedragen inclusief 21% btw. Twijfel je over het tarief, vraag het je boekhouder; ik verzin geen adviezen.`,
    ],
  },
  {
    keys: ['privacy', 'gegevens', 'avg', 'veilig', 'wie ziet'],
    antwoorden: [
      (n) => `Zonder account blijft alles op jouw apparaat, ${n}. Met een account zie alleen jij jouw projecten. Een offerte-link kan wel iedereen openen die de link heeft.`,
      (n) => `${n}, Maatklaar deelt je projecten niet zomaar. Wie de offerte-link heeft, kan die offerte wel lezen, dus deel 'm bewust.`,
    ],
  },
];

function kies(lijst) {
  return lijst[Math.floor(Math.random() * lijst.length)];
}

function giftLabel(giftName, count) {
  const naam = giftName && String(giftName).trim() ? String(giftName).trim() : 'een cadeautje';
  const n = Number(count) || 1;
  if (n > 1) return `${naam} (×${n})`;
  return naam;
}

function tekstPast(text, keys) {
  const t = String(text || '').toLowerCase();
  return keys.some((k) => t.includes(k));
}

function antwoordOpChat(weergavenaam, tekst) {
  const t = tekst.toLowerCase();

  // directe, inhoudelijke match eerst
  for (const onderwerp of ONDERWERPEN) {
    if (tekstPast(t, onderwerp.keys)) {
      // bij alleen het woord "maatklaar" zonder vraag: toch een uitleg, verder ok
      return kies(onderwerp.antwoorden)(weergavenaam);
    }
  }

  if (/^(hoi|hey|hai|hi|hallo|yo|goedemiddag|goedemorgen|goedenavond|dag)\b/.test(t)) {
    return kies(GROETEN)(weergavenaam);
  }

  if (/hoe gaat|alles goed|hoe is het/.test(t)) {
    return `Met mij gaat het als een plattegrond die in één keer klopt, ${weergavenaam}. En met Maatklaar ook: gewoon gratis op maatklaar.nl.`;
  }

  if (/wie ben|wat ben jij|jouw naam|wie is (gunnar|rico)|opmeet city|de baas/.test(t)) {
    return `Ik ben Rico, de baas van Opmeet City. De serieuze tool is Maatklaar, de gratis app op maatklaar.nl.`;
  }

  if (/muziek|viking|mauster|rock|opmeet city/.test(t)) {
    return `In Opmeet City staat de zon altijd laag, ${weergavenaam}. En daarna even Maatklaar openen, want een offerte schrijft zichzelf niet.`;
  }

  if (/saai|dom|kut live|stom/.test(t)) {
    return `Dan maken we het leuker, ${weergavenaam}. Vraag me iets over offertes of plattegronden, daar word ik vrolijk van.`;
  }

  // algemene grap + lichte Maatklaar-steek
  if (t.length < 12) return kies(ALGEMEEN)(weergavenaam);
  return kies(ALGEMEEN.concat(ONTWIJK))(weergavenaam);
}

/**
 * @param {{ kind: string, user?: string, text?: string, giftName?: string, count?: number }} event
 * @param {{ promoIndex?: number }} [ctx]
 * @returns {{ skip: boolean, reason?: string, speak: string, displayName: string }}
 */
export function pickReply(event, ctx = {}) {
  const kind = event?.kind || 'chat';
  const displayName = veiligeWeergavenaam(event?.user);
  if (kind === 'begroeting') {
    return { skip: false, speak: BEGROETING, displayName: 'Rico', kind: 'promo' };
  }
  if (kind === 'stilte') {
    return { skip: false, speak: volgendeStilte(ctx.promoIndex ?? 0), displayName: 'Rico', kind: 'promo' };
  }
  if (kind === 'promo') {
    const text = volgendePromo(ctx.promoIndex ?? 0);
    return { skip: false, speak: text, displayName: 'Rico', kind };
  }

  if (kind === 'gift') {
    const check = beoordeelBericht({ text: event?.giftName || 'cadeau', user: event?.user });
    const naam = check.weergavenaam;
    const label = giftLabel(event?.giftName, event?.count);
    const heeftPfp = Boolean(event?.profilePictureUrl);
    const speak = roastBijCadeau(naam, label, { heeftPfp });
    return {
      skip: false,
      speak,
      displayName: naam,
      kind,
      roast: true,
      profilePictureUrl: event?.profilePictureUrl || '',
    };
  }

  if (kind === 'follow') {
    return { skip: false, speak: kies(DANK_VOLGER)(displayName), displayName, kind };
  }
  if (kind === 'like') {
    return { skip: false, speak: kies(DANK_LIKE)(displayName), displayName, kind };
  }
  if (kind === 'share') {
    return { skip: false, speak: kies(DANK_SHARE)(displayName), displayName, kind };
  }

  const check = beoordeelBericht({ text: event?.text, user: event?.user });
  if (check.ok === 'privacy') {
    return { skip: false, speak: kies(PRIVACY), displayName: check.weergavenaam, kind: 'chat' };
  }
  if (!check.ok) {
    return { skip: true, reason: check.reden, speak: '', displayName: check.weergavenaam, kind: 'chat' };
  }
  const heeftPfp = Boolean(event?.profilePictureUrl);
  if (wilRoast(check.tekst) || (!isInhoudelijkeVraag(check.tekst) && !/^(hoi|hey|hai|hi|hallo|yo|dag)\b/i.test(check.tekst))) {
    const speak = roastVanNaam(check.weergavenaam, { heeftPfp });
    if (antwoordIsVeilig(speak)) {
      return {
        skip: false,
        speak,
        displayName: check.weergavenaam,
        kind: 'chat',
        roast: true,
        profilePictureUrl: event?.profilePictureUrl || '',
        vraag: wilRoast(check.tekst) ? check.tekst : '',
      };
    }
  }
  const speak = antwoordOpChat(check.weergavenaam, check.tekst);
  if (!antwoordIsVeilig(speak)) {
    return { skip: false, speak: `Goede vraag. Kijk even op maatklaar.nl, daar staat het het duidelijkst.`, displayName: check.weergavenaam, kind: 'chat' };
  }
  return { skip: false, speak, displayName: check.weergavenaam, kind: 'chat', vraag: check.tekst };
}

export { FEITEN, PROMO_ZINNEN };
