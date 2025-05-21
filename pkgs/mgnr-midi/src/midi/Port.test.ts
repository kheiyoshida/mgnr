import easymidi from 'easymidi'
import { MidiMessageEvent, MidiPort } from './Port'
import { mockOutputPorts } from '../__tests__/mock'
import { MidiNote } from './types'
import { Scheduler, Time } from '../schedule'

jest.mock('easymidi')
beforeAll(mockOutputPorts)

const portName = 'midi port 1'

beforeEach(jest.clearAllMocks)

describe(`${MidiMessageEvent.name}`, () => {
  test(`${MidiMessageEvent.prototype.invoke}`, () => {
    const output = new easymidi.Output(portName)
    const spySend = jest.spyOn(easymidi.Output.prototype, 'send').mockImplementation()
    const onNote: MidiNote = {
      note: 60,
      velocity: 100,
      channel: 0,
    }
    const event = new MidiMessageEvent(output, new Time(0), onNote)

    event.invoke()

    expect(spySend).toHaveBeenCalledWith('noteon', onNote)
  })

  test(`${MidiMessageEvent.prototype.isIdentical}`, () => {
    const output = new easymidi.Output(portName)
    const onNote: MidiNote = {
      note: 60,
      velocity: 100,
      channel: 0,
    }
    const event1 = new MidiMessageEvent(output, new Time(0), onNote)
    const event2 = new MidiMessageEvent(output, new Time(0), onNote)
    const event3 = new MidiMessageEvent(output, new Time(0), { ...onNote, velocity: 0 })
    const event4 = new MidiMessageEvent(output, new Time(2), onNote)

    expect(event1.isIdentical(event2)).toBe(true)
    expect(event1.isIdentical(event3)).toBe(false)
    expect(event1.isIdentical(event4)).toBe(false)
  })
})

describe(`${MidiPort.name}`, () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => {
    Scheduler.dispose()
    jest.useRealTimers()
  })

  it(`can be created with MIDI port name`, () => {
    const portName = 'midi port 1'
    const port = new MidiPort(portName)
    expect(port.portName).toBe(portName)
    expect(easymidi.Output).toHaveBeenCalledWith(portName)
  })
  it(`should throw when port name was not found`, () => {
    const portName = 'foobar'
    expect(() => {
      new MidiPort(portName)
    }).toThrowErrorMatchingInlineSnapshot(
      `"Output port foobar is not available. Available ports are: midi port 1, midi port 2"`
    )
  })
  it(`should schedule midi messages`, () => {
    const spySend = jest.spyOn(easymidi.Output.prototype, 'send').mockImplementation()
    const portName = 'midi port 1'
    const port = new MidiPort(portName)

    const onNote: MidiNote = { channel: 0, note: 60, velocity: 100 }
    const offNote: MidiNote = { ...onNote, velocity: 0 }
    port.scheduleNotes([
      { time: new Time(0), midi: onNote },
      { time: new Time(2), midi: offNote },
    ])

    const scheduler = Scheduler.get()
    expect(scheduler.currentTime.index).toBe(0)
    scheduler.start()

    jest.advanceTimersByTime(0)
    expect(spySend).toHaveBeenCalledWith('noteon', onNote)

    jest.advanceTimersByTime(Time.unitInMillis * 2)
    expect(spySend).toHaveBeenCalledWith('noteoff', offNote)
  })
})
