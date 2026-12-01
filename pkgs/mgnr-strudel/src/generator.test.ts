import { gen } from './generator'

describe(`generator`, () => {
  test(`${gen.name} should make a generator once and return the same instance`, () => {
    const genFirstEval = gen('g1')
    const genSecondEval = gen('g1')
    expect(genFirstEval).toBeDefined()
    expect(genSecondEval).toBeDefined()
    expect(genFirstEval).toBe(genSecondEval)
  })
})
