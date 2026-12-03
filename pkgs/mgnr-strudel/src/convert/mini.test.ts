import { convertToMini } from './mini'
import { Sequence } from '@mgnr/core'
import { SampleNameMapper } from '../scale'

describe(`${convertToMini.name}`, () => {
  it(`should convert mgnr sequence into strudel-ready mini notation`, () => {
    const seq = new Sequence({
      length: 4,
      division: 16
    })
    seq.replaceEntireNotes({
      0: [
        { pitch: 60, vel: 100, dur: 1 }
      ],
      2: [
        { pitch: 64, vel: 100, dur: 1 },
      ],
    })
    const converted = convertToMini(seq)

    expect(converted).toHaveLength(1) // just one for duration = 1
    expect(converted[0].notes).toBe(`<60 - 64 - >*16`)
    expect(converted[0].noteDuration).toBe(1)
  })

  it(`can stack notes at the same position`, () => {
    const seq = new Sequence({
      length: 4,
      division: 16
    })
    seq.replaceEntireNotes({
      0: [
        { pitch: 60, vel: 100, dur: 1 },
        { pitch: 67, vel: 100, dur: 1 }
      ],
      2: [
        { pitch: 64, vel: 100, dur: 1 },
        { pitch: 67, vel: 100, dur: 1 },
        { pitch: 69, vel: 100, dur: 1 }
      ],
    })
    const converted = convertToMini(seq)
    expect(converted).toHaveLength(1)
    expect(converted[0].notes).toBe(`<[60, 67] - [64, 67, 69] - >*16`)
    expect(converted[0].noteDuration).toBe(1)
  })

  it(`can handle notes with different durations`, () => {
    const seq = new Sequence({
      length: 4,
      division: 16
    })
    seq.replaceEntireNotes({
      0: [
        { pitch: 60, vel: 100, dur: 1 }
      ],
      2: [
        { pitch: 64, vel: 100, dur: 1 },
      ],
      3: [
        { pitch: 67, vel: 100, dur: 2 }
      ]
    })
    const converted = convertToMini(seq)
    expect(converted).toHaveLength(2)
    expect(converted[0].notes).toBe(`<60 - 64 - >*16`)
    expect(converted[0].noteDuration).toBe(1)
    expect(converted[1].notes).toBe(`<- - - 67 >*16`)
    expect(converted[1].noteDuration).toBe(2)
  })

  it(`can handle notes with runtime random duration`, () => {
    const seq = new Sequence({
      length: 4,
      division: 16
    })
    seq.replaceEntireNotes({
      0: [
        { pitch: 60, vel: 100, dur: 1 }
      ],
      2: [
        { pitch: 67, vel: 100, dur: { min: 2, max: 4} }
      ]
    })
    const converted = convertToMini(seq)
    expect(converted).toHaveLength(2)
    expect(converted[0].notes).toBe(`<60 - - - >*16`)
    expect(converted[0].noteDuration).toBe(1)
    expect(converted[1].notes).toBe(`<- - 67 - >*16`)
    expect(converted[1].noteDuration).toBeGreaterThanOrEqual(2)
    expect(converted[1].noteDuration).toBeLessThanOrEqual(4)
  })

  it(`can map to actual sample name if mapper provided`, () => {
    const mapper: SampleNameMapper = new SampleNameMapper({ bd: 60, hh: 61, sd: 62 })
    const seq = new Sequence({
      length: 4,
      division: 16
    })
    seq.replaceEntireNotes({
      0: [
        { pitch: 60, vel: 100, dur: 1 }
      ],
      1: [
        { pitch: 61, vel: 100, dur: 1 }
      ],
      2: [
        { pitch: 60, vel: 100, dur: 1 },
        { pitch: 62, vel: 100, dur: 1 }
      ],
      3: [
        { pitch: 61, vel: 100, dur: 1 }
      ],
    })
    const converted = convertToMini(seq, mapper)

    expect(converted).toHaveLength(1)
    expect(converted[0].notes).toBe(`<bd hh [bd, sd] hh >*16`)
  })
})
