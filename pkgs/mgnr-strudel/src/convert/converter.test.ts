import { convertToMini } from './converter'
import { Sequence } from '@mgnr/core'

describe(`${convertToMini.name}`, () => {
  it(`should convert mgnr sequence into strudel ready mini notation`, () => {
    const seq = new Sequence({
      length: 16
    })

    expect(seq.length).toBe(16)

    const converted = convertToMini(seq)

    expect(converted).toBe(`<${"- ".repeat(16)}>*16`)


  })
})
