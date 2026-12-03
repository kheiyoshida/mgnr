import { Sequence } from '@mgnr/core'
import { MiniPatternLayer } from './pattern'
import { randomIntInclusiveBetween } from '../utils/random'
import { SampleNameMapper } from '../scale'

export function convertToMini (sequence: Sequence, sampleMapper?: SampleNameMapper): MiniPatternLayer[] {
  const noteLayers: Record<number, (number|string|(number|string)[])[]> = {}

  // insert each note to the corresponding duration layer
  for (let pos = 0; pos < sequence.length; pos++) {
    const posNotes = sequence.notes[pos]
    if (!posNotes) continue;

    for (const n of posNotes) {
      const dur = typeof n.dur === 'number' ? n.dur : randomIntInclusiveBetween(n.dur.min, n.dur.max);

      if (n.pitch === 'random') continue; // TODO: handle runtime random pitch somehow

      noteLayers[dur] ??= Array(sequence.length).fill(null)

      const note = sampleMapper ? sampleMapper.toSample(n.pitch) : n.pitch

      if (!noteLayers[dur][pos]) {
        noteLayers[dur][pos] = note
      } else {
        const existing = noteLayers[dur][pos]
        if (typeof existing === 'number') noteLayers[dur][pos] = [existing, note]
        else if (typeof existing === 'string') noteLayers[dur][pos] = [existing, note]
        else noteLayers[dur][pos] = [...(noteLayers[dur][pos] as number[]), note]
      }
    }
  }

  // convert each layer to mini notation
  const miniLayers: MiniPatternLayer[] = []
  for (const noteDur in noteLayers) {
    const layer = noteLayers[noteDur]
    let mini = ``
    for (const n of layer) {
      if (!n) mini += `- `
      else if (Array.isArray(n)) mini += `[${n.join(', ')}] `
      else mini += `${n} `
    }
    miniLayers.push({
      noteDuration: parseInt(noteDur),
      notes: `<${mini}>*${sequence.division}`,
    })
  }

  return miniLayers
}
