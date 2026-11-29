import { Sequence } from '@mgnr/core'

export const convertToMini = (sequence: Sequence): string => {
  let notes = ``

  for (let p = 0; p < sequence.length; p++) {
    const posNotes = sequence.notes[p]
    if (posNotes != undefined) {
      for (const n of posNotes) {
        notes += `${n.pitch} ` // TODO: handle multiple notes
      }
    } else {
      notes += `- `
    }
  }

  return `<${notes}>*${sequence.division}`
}
