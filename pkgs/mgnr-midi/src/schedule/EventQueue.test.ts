import { EventQueue } from './EventQueue'
import { MidiMessageEvent, MidiMessageType, ScheduledCallbackEvent, SchedulerEvent } from './Event'
import { Time } from './Time'

describe(`${EventQueue.name}`, () => {
  it(`should be a priority queue that sorts events automatically`, () => {
    const queue = new EventQueue()
    const cb = jest.fn()

    const a = new ScheduledCallbackEvent(0, cb)
    const b = new ScheduledCallbackEvent(2, cb)
    const c = new ScheduledCallbackEvent(4, cb)
    const d = new ScheduledCallbackEvent(1, cb)
    queue.push(a, b, c, d)

    const result = queue.retrieve(new Time(2))
    expect(result).toEqual([a, d, b])
  })

  class MidiMessageEventImpl extends MidiMessageEvent {
    constructor(time: Time | number, message: MidiMessageType) {
      super(time, message)
    }
    isIdentical(other: SchedulerEvent): boolean {
      if (other instanceof MidiMessageEvent) {
        return this.messageType === other.messageType
      }
      return false
    }
    invoke(): void {
      throw new Error('Method not implemented.')
    }
  }

  it(`should place callback events before midi events, and messages with order of NoteOn,Off, CC `, () => {
    const queue = new EventQueue()
    const cb = jest.fn()

    const a = new ScheduledCallbackEvent(0, cb)
    const b = new MidiMessageEventImpl(0, MidiMessageType.NoteOn)
    const c = new MidiMessageEventImpl(0, MidiMessageType.NoteOff)
    const d = new MidiMessageEventImpl(0, MidiMessageType.CC)
    queue.push(d, b, c, a)

    const result = queue.retrieve(new Time(0))
    expect(result).toEqual([a, b, c, d])
  })

  it(`should not allow identical events`, () => {
    const queue = new EventQueue()

    const a = new MidiMessageEventImpl(0, MidiMessageType.NoteOn)
    const b = new MidiMessageEventImpl(0, MidiMessageType.NoteOn)
    queue.push(a,b)

    const result = queue.retrieve(new Time(0))
    expect(result).toEqual([a])
  })
})
