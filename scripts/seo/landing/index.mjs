// Zoekintentie-landingspagina's (december 2026). Elke pagina mikt op één onderwerp dat nog niet bestond.
import { schilderwerkPagina } from './schilderwerk.mjs'
import { stucwerkPagina } from './stucwerk.mjs'
import { toiletPagina } from './toilet.mjs'
import { vloerPagina } from './vloer.mjs'
import { tegelsPagina } from './tegels.mjs'
import { voorbeeldPagina } from './voorbeeld.mjs'
import { ondertekenenPagina } from './ondertekenen.mjs'
import { aanbouwPagina } from './aanbouw.mjs'

export const landingPaginas = () => [
  schilderwerkPagina(), stucwerkPagina(), toiletPagina(), vloerPagina(), tegelsPagina(), voorbeeldPagina(), ondertekenenPagina(), aanbouwPagina(),
]

/** [pad, linktekst] voor footer, hub en linklijsten. */
export const landingLinks = () => landingPaginas().map((p) => [p.pad, p.kort])
