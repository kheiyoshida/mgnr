import { makeSampleScale, makeScale } from './scale'
import { ScaleConf } from '@mgnr/core'

describe(`scale`, () => {
  test(`${makeScale.name} should make scale only once`, () => {
    const scaleConf: ScaleConf = { range: { min: 32, max: 88}, key: 'C', pref: 'omit27'}
    const scale1 = makeScale('scale', scaleConf)
    const scale2 = makeScale('scale', scaleConf)
    expect(scale1).toBe(scale2)
  })
})

test(`makeSampleScale`, () => {
  const scale = makeSampleScale('sample', ['bd', 'hh', 'sd'])
  expect(typeof scale.pickRandomPitch()).toBe('number')
})
