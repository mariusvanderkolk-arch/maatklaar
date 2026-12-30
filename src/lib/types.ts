/** Kern-datatypes van Maatklaar. Alle maten in meters, tenzij anders vermeld. */

export type ScopeKey =
  | 'sloopwerk'
  | 'container'
  | 'waterdicht'
  | 'egaliseren'
  | 'vloerverwarming'
  | 'wandtegels'
  | 'vloertegels'
  | 'inloopdouche'
  | 'toilet'
  | 'wastafelmeubel'
  | 'kitwerk'
  | 'stucwerk'
  | 'fontein'
  | 'spatwand'
  | 'legvloer'
  | 'ondervloer'
  | 'plinten'
  | 'dekvloer'
  | 'leidingwerk'
  | 'elektra'
  | 'radiator'
  | 'ventilatie'
  | 'bad'
  | 'deur'
  | 'plafond'
  | 'keukenDemontage'
  | 'keukenMontage'
  | 'werkblad'
  | 'uitsparingen'
  | 'apparatuur'
  | 'perilex'
  | 'voorzetwand'
  | 'nis'
  | 'accessoires'
  | 'deurenInkorten'
  // aanbouw (casco)
  | 'grondwerk'
  | 'fundering'
  | 'buitenmuur'
  | 'dak'
  | 'isolatie'
  | 'kozijnen'
  | 'gevelDoorbraak'
  | 'hwa'
  | 'sauswerk'
  | 'behang'

export type Scope = Record<ScopeKey, boolean>

export type ProjectType = 'badkamer' | 'toilet' | 'keuken' | 'vloer' | 'aanbouw' | 'stucwerk' | 'schilderwerk'

/** Soort klikvloer (laminaat of PVC). Een tegelvloer loopt via de werkzaamheid 'vloertegels'. */
export type VloerSoort = 'laminaat' | 'pvc'

export interface LegvloerSpec {
  soort: VloerSoort
  /** m² per pak */
  m2PerPak: number
}

export interface Opening {
  id: string
  type: 'deur' | 'raam'
  /** breedte in m */
  breedte: number
  /** hoogte in m */
  hoogte: number
  /** onderkant opening boven de vloer in m (deur = 0) */
  vanafVloer: number
}

export interface TileSpec {
  /** lengte tegel in cm */
  lengte: number
  /** breedte tegel in cm */
  breedte: number
  /** m² per doos */
  m2PerDoos: number
  /** tegeldikte in mm */
  dikte: number
  /** voegbreedte in mm */
  voeg: number
}

export interface Afmetingen {
  lengte: number
  breedte: number
  hoogte: number
  /** tot welke hoogte de wanden betegeld worden (m) */
  tegelhoogte: number
  openingen: Opening[]
  /** douchezone (inloopdouche) in m */
  douche: { breedte: number; diepte: number }
  /** laagdikte egaliseren in mm */
  egaliseerDikte: number
  /** tegelwand achter het aanrecht (keuken): lengte en hoogte in m */
  spatwand: { lengte: number; hoogte: number }
  /** aanbouw: breedte van de doorbraak in de bestaande gevel en dakoverstek (m) */
  aanbouw?: { doorbraak: number; overstek: number }
  /** vorm van de ruimte; ontbreekt = rechthoek L × B */
  vorm?: RuimteVorm
}

/**
 * Vorm van de ruimte (opmeten). L: in hoek `hoek` (rb = rechtsboven, ro = rechtsonder, lb, lo) is een stuk van a × b m
 * weggelaten (a langs de lengte, b langs de breedte). nis: in wand `wand` zit een uitsparing naar buiten van a m breed
 * en b m diep, op `pos` m vanaf de linker-/bovenhoek (ontbreekt = midden).
 */
export interface RuimteVorm {
  soort: 'L' | 'nis'
  hoek?: 'rb' | 'ro' | 'lb' | 'lo'
  wand?: 'boven' | 'rechts' | 'onder' | 'links'
  a: number
  b: number
  pos?: number
}

/** Eigen plek van een onderdeel op de plattegrond: wand + plek langs de wand (m), of x/y (m) voor de douche; s = scharnier van een deur. */
export interface PlanPositie {
  w?: 'boven' | 'rechts' | 'onder' | 'links'
  p?: number
  x?: number
  y?: number
  s?: 'begin' | 'eind'
}

/** Instellingen van de opmeten-plattegrond van een project. */
export interface PlattegrondInstelling {
  /** versleepte onderdelen: sleutel (o:<openingId>, toilet, wastafel, fontein, bad, radiator, douche) → positie */
  pos?: Record<string, PlanPositie>
  /** true = plattegrond niet op de offerte */
  uitOfferte?: boolean
}

export interface PhotoRef {
  id: string
  naam: string
  createdAt: number
}

/** Geregistreerde uren op een dag. */
export interface UrenLog {
  id: string
  /** YYYY-MM-DD */
  datum: string
  /** werkzaamheid (scope-sleutel) of leeg voor algemeen */
  taak?: string
  uren: number
  omschrijving: string
}

export type KostSoort = 'materiaal' | 'meerwerk' | 'overig'

/** Werkelijke uitgave: bonnetje materiaal, meerwerk of overige kosten (incl. btw). */
export interface ExtraKost {
  id: string
  datum: string
  omschrijving: string
  soort: KostSoort
  bedrag: number
}

export interface Planning {
  /** startdatum YYYY-MM-DD */
  start?: string
  /** werkuren per dag */
  dagUren: number
  /** ook op zaterdag en zondag werken */
  weekend: boolean
  /** aangepaste werkdagen per taak (scope-sleutel) */
  dagen: Record<string, number>
  /** aangepaste droog-/wachttijd in dagen per taak */
  droogdagen: Record<string, number>
  logs: UrenLog[]
  kosten: ExtraKost[]
}

/** Offertegegevens die bij het project bewaard blijven. */
export interface OfferteStatus {
  nummer?: string
  /** offertedatum YYYY-MM-DD */
  datum?: string
  metArbeid?: boolean
  /** soort prijsafspraak: indicatieve raming (standaard), richtprijs (max. 10% hoger zonder toestemming) of vaste prijs */
  prijsSoort?: 'indicatief' | 'richt' | 'vast'
  /** wanneer en hoe lang (vrije tekst, bijv. "Start week 12, 5 werkdagen") */
  uitvoering?: string
  /** laatst gedeeld (ms) */
  gedeeldOp?: number
  /** handmatig vastgelegd akkoord van de klant */
  akkoord?: { naam: string; datum: string }
  /** vergeet-check: regels die de aannemer bewust als 'niet nodig' heeft weggeklikt */
  vergeetNietNodig?: string[]
  /** meetcontroles: melding-ids die de aannemer met 'Klopt zo' heeft weggeklikt (id bevat de maten) */
  meetKloptZo?: string[]
  /** digitale ondertekening: deellink-token en (na tekenen) de handtekening */
  teken?: {
    token: string
    hash: string
    nr: string
    code: string
    gedeeldOp: number
    getekend?: { naam: string; op: string; handtekening: string }
    /** offerte geldig tot (YYYY-MM-DD), vastgelegd bij het delen */
    geldigTot?: string
    /** eerste keer dat de klant de link opende (ISO), van de server */
    bekekenOp?: string
    /** laatste keer dat de aannemer een herinnering opende/sloot (ms) */
    herinnerdOp?: number
    /** getekend, maar de aannemer heeft het nog niet gezien (melding/badge) */
    nieuwGetekend?: boolean
    /** geheim waarmee (ook zonder account) deze link kan worden ingetrokken; alleen lokaal/in eigen sync */
    eigenaarGeheim?: string
    /** link ingetrokken (ISO) */
    ingetrokkenOp?: string
    /** herziene offerte: code van de vorige gedeelde versie (voor de vergelijking per regel) */
    vorigeCode?: string
  }
}

/** Status van een woning in een serie (handmatig of afgeleid uit de offerte). */
export type SerieStatus = 'te-meten' | 'offerte-klaar' | 'getekend' | 'in-uitvoering' | 'klaar'

/** Serie-werk: meerdere woningen met dezelfde maten (bijv. 20 badkamers in een appartementencomplex). */
export interface SerieInfo {
  /** gedeelde serie-id van alle woningen in de serie */
  id: string
  /** naam van de serie, bijv. de naam van het bronproject */
  naam: string
  /** label van deze woning, bijv. "Woning 12" */
  woning: string
  /** project-id van het sjabloon waar deze woning uit is gemaakt (ontbreekt bij het bronproject zelf) */
  bronId?: string
  /** handmatige status; ontbreekt = afgeleid uit de offerte */
  status?: SerieStatus
  /** korte omschrijving van de afwijking t.o.v. het sjabloon */
  afwijking?: string
  /** sjabloon-totaal (incl. btw) bij het starten van de serie, voor het prijsverschil per woning */
  basisTotaal?: number
}

export interface Project {
  id: string
  naam: string
  klant: string
  /** verwijzing naar de klantenlijst (klant-…); naam en adres blijven ook los op het project staan */
  klantId?: string
  adres: string
  type: ProjectType
  afwerking?: import('./afwerking').AfwerkSpec
  schilderPlan?: import('./schilderplan').SchilderPlan
  /** opmeten-plattegrond: eigen posities en of hij op de offerte komt */
  plattegrond?: PlattegrondInstelling
  createdAt: number
  updatedAt: number
  scope: Scope
  afmetingen: Afmetingen
  wandtegel: TileSpec
  vloertegel: TileSpec
  /** laminaat/PVC (ruimte 'vloer') */
  legvloer: LegvloerSpec
  /** snijverlies in procenten */
  snijverlies: number
  /** uurtarief in euro incl. btw, voor de indicatieve arbeidsraming */
  uurtarief: number
  /** opslag voor onvoorziene kosten in procenten (over materiaal + arbeid); ontbreekt = 0 */
  onvoorzien?: number
  /** woning ouder dan 2 jaar: arbeid op de offerte met 9% btw (uurtarief is dan incl. 9%); ontbreekt = 21% */
  arbeid9?: boolean
  /** marge op materiaal in procenten (verwerkt in de materiaalprijzen op de offerte); ontbreekt = 0 */
  marge?: number
  /** marge per materiaalregel (sleutel → %), gaat voor de projectmarge */
  margeRegels?: Record<string, number>
  /** keuken: kastlengtes, werkblad en inbouwapparatuur; ontbreekt = standaard (zie keuken.ts) */
  keuken?: import('./keuken').KeukenSpec
  /** meer- en minderwerk (meerwerkbonnen); ontbreekt = geen */
  meerwerk?: import('./meerwerk').MeerwerkItem[]
  /** keuze bij 'Huur container': maat (m³, of auto) en afvalsoort */
  container?: ContainerKeuze
  fotos: PhotoRef[]
  /** handmatig toegevoegde artikelen (catalogus of eigen artikel) met eigen aantal */
  extraArtikelen?: ExtraArtikel[]
  /** afgevinkte regels op de inkooplijst */
  afgevinkt: Record<string, boolean>
  notities: string
  /** sanitair (toilet, wastafel, douche, bad) wordt door de klant geleverd: niet in materiaal, montage blijft */
  sanitairDoorKlant?: boolean
  /** vast blok "Aannames en niet inbegrepen" op de offerte (undefined = oud project, niet tonen) */
  aannames?: string
  voorbeeld?: boolean
  /** vaste sleutel van een voorbeeldproject (om nieuwe voorbeelden één keer toe te voegen) */
  voorbeeldId?: string
  planning?: Planning
  offerte?: OfferteStatus
  /** opleverrapport (checklist, restpunten, handtekeningen); ontbreekt = nog niet gestart */
  oplevering?: import('./oplevering').Oplevering
  /** klantaanvraag via de aanvraaglink (alleen voor de aannemer, niet op de offerte) */
  aanvraag?: { tekst: string; datum: number }
  /** laatste AI-fotoanalyse (suggesties) */
  aiAnalyse?: AiResultaat
  /** serie-werk: deze woning hoort bij een serie met dezelfde maten */
  serie?: SerieInfo
}

/** Opgeslagen AI-analyse bij een project. */
export interface AiResultaat {
  datum: number
  provider: string
  model: string
  fotoIds: string[]
  analyse: import('./ai').AiAnalyse
  /** welke suggesties al zijn overgenomen (bijv. 'werk:wandtegels', 'maat:lengte') */
  overgenomen: string[]
}

export type ContainerMaat = 3 | 6 | 10 | 15
export type AfvalSoort = 'gemengd' | 'puin' | 'hout' | 'grond'
export interface ContainerKeuze {
  /** ontbreekt = automatisch op basis van het afvalvolume */
  maat?: ContainerMaat
  /** ontbreekt = gemengd bouw- en sloopafval */
  soort?: AfvalSoort
}

export interface ExtraArtikel {
  /** unieke sleutel van de regel */
  sleutel: string
  /** ProductId uit de catalogus of 'eigen-…' */
  id: string
  aantal: number
}
