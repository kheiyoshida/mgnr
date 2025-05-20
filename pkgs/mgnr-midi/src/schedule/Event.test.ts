import { ScheduledCallbackEvent, SchedulerEvent } from './Event'

describe(`${SchedulerEvent.name}`, () => {
  test(`${ScheduledCallbackEvent.name}`, () => {
    const cb = jest.fn()
    const event = new ScheduledCallbackEvent(1, cb)

    expect(event.time.index).toEqual(1)

    event.invoke()
    expect(cb).toHaveBeenCalledTimes(1)
  })
})
