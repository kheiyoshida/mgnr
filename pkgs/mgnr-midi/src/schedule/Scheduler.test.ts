import { Scheduler } from './Scheduler'
import { Time } from './Time'
import { MidiMessageEvent, MidiMessageType, ScheduledCallbackEvent, SchedulerEvent } from './Event'

describe(`${Scheduler.name}`, () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => {
    Scheduler.dispose()
    jest.useRealTimers()
  })

  it(`can schedule events specifying the firing timing, and the events fire at the specified timing`, () => {
    const scheduler = Scheduler.get()
    const cb = jest.fn()
    const cb2 = jest.fn()
    const cb3 = jest.fn()

    scheduler.scheduleEvents(
      new ScheduledCallbackEvent(0, cb),
      new ScheduledCallbackEvent(1, cb2),
      new ScheduledCallbackEvent(2, cb3)
    )
    scheduler.start()

    jest.advanceTimersByTime(0)
    expect(cb).toHaveBeenCalled()
    expect(cb2).not.toHaveBeenCalled()
    expect(cb3).not.toHaveBeenCalled()

    jest.advanceTimersByTime(Time.unitInMillis) // 1
    expect(cb2).toHaveBeenCalled()
    expect(cb3).not.toHaveBeenCalled()

    jest.advanceTimersByTime(Time.unitInMillis) // 2
    expect(cb3).toHaveBeenCalled()
  })

  it(`can set a window between midi messages at a time`, () => {
    const scheduler = Scheduler.get()
    const mockMidiSend = jest.fn()
    const cb = jest.fn()

    class MidiMessageEventImpl extends MidiMessageEvent {
      constructor(time: number, message: MidiMessageType) {
        super(time, message)
      }
      invoke(): void {
        mockMidiSend()
      }
      isIdentical(): boolean {
        return false
      }
    }

    // set window
    Scheduler.multiEventsBufferInterval = 2

    // 3 callbacks at a time
    scheduler.scheduleEvents(
      new ScheduledCallbackEvent(2, cb),
      new MidiMessageEventImpl(2, MidiMessageType.NoteOn),
      new MidiMessageEventImpl(2, MidiMessageType.NoteOn),
      new MidiMessageEventImpl(2, MidiMessageType.NoteOn)
    )
    scheduler.start()

    jest.advanceTimersByTime(0)
    expect(mockMidiSend).not.toHaveBeenCalled()
    expect(cb).not.toHaveBeenCalled()

    jest.advanceTimersByTime(Time.unitInMillis * 2) // 2
    expect(cb).toHaveBeenCalled()
    expect(mockMidiSend).toHaveBeenCalledTimes(1)

    jest.advanceTimersByTime(1)
    expect(mockMidiSend).toHaveBeenCalledTimes(1)

    jest.advanceTimersByTime(1) // Time:2 + 2ms
    expect(mockMidiSend).toHaveBeenCalledTimes(2)

    jest.advanceTimersByTime(2) // Time:2 + 2ms * 2
    expect(mockMidiSend).toHaveBeenCalledTimes(3)
  })
})
