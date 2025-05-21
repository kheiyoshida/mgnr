import { CallbackEvent, SchedulerEvent } from './Event'

describe(`${SchedulerEvent.name}`, () => {
  test(`${CallbackEvent.name}`, () => {
    const cb = jest.fn()
    const event = new CallbackEvent(1, cb)

    expect(event.time.index).toEqual(1)

    event.invoke()
    expect(cb).toHaveBeenCalledTimes(1)
  })
})
