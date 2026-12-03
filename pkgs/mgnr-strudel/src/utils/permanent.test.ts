import { makePermanent } from './permanent'

type Foo = { val: number }

test(`${makePermanent.name}`, () => {
  const foo = makePermanent<Foo>(
    'foo',
    () => <Foo>{ val: 1 },
    (r) => r.val = 2
  )

  expect(foo.val).toBe(1)

  const foo2nd = makePermanent<Foo>(
    'foo',
    () => <Foo>{ val: 1 },
    (r) => r.val = 2
  )

  expect(foo2nd.val).toBe(2)
})
