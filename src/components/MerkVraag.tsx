import { useSyncExternalStore } from 'react'
import { Button, Dialog } from './ui'
import { abonneerMerkVraag, beantwoordMerkVraag, MERK_VRAAG, MERK_VRAAG_UITLEG, merkVraagOpen } from '../lib/merkVraag'
import { MerkVoet } from './MerkVoet'

/** Eenmalige ja/nee-vraag aan de vakman vóór het eerste document eruit gaat. */
export function MerkVraag() {
  const open = useSyncExternalStore(abonneerMerkVraag, merkVraagOpen, () => false)
  return (
    <Dialog
      open={open}
      onClose={() => beantwoordMerkVraag(null)}
      title={MERK_VRAAG}
      sub={MERK_VRAAG_UITLEG}
      footer={
        <>
          <Button variant="secondary" onClick={() => beantwoordMerkVraag(false)} data-testid="merk-vraag-nee">
            Nee
          </Button>
          <Button onClick={() => beantwoordMerkVraag(true)} data-testid="merk-vraag-ja">
            Ja
          </Button>
        </>
      }
    >
      <div data-testid="merk-vraag">
        <MerkVoet />
      </div>
    </Dialog>
  )
}
