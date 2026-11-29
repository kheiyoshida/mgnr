import { convertToMini } from '../convert/converter'
import { Scale, SequenceGenerator } from '@mgnr/core'

const g = new SequenceGenerator({
  scale: new Scale({ key: 'C', pref: 'omit25', range: { min: 42, max: 68 } }),
  sequence: {
    division: 16,
    density: 0.5,
    length: 16,
  },
  note: {
    duration: 1,
  },
})

g.constructNotes()

export const ex1miniString = convertToMini(g.sequence)
