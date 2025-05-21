import * as core from 'mgnr-core'
import { SequenceNoteMap } from 'mgnr-core'
import { MidiCh, MidiChOutlet } from './Outlet'
import { MidiChOutletPort } from './OutletPort'
import { Scheduler, Time } from '../schedule'

describe.skip(`${MidiChOutletPort.name}`, () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it(`can loop sequence to send each note to the midi channel`, () => {
    const ch: MidiCh = {
      sendNotes: jest.fn(),
    }
    const outlet = new MidiChOutlet(ch)
    const generator = new core.SequenceGenerator({
      sequence: {
        fillStrategy: 'fixed',
        division: 8,
        length: 8,
      },
    })
    const outletPort = outlet.assignGenerator(generator)

    const noteMap: SequenceNoteMap = {
      1: [
        {
          pitch: 60,
          vel: 100,
          dur: 1,
        },
      ],
      3: [
        {
          pitch: 67,
          vel: 100,
          dur: 2,
        },
      ],
    }
    generator.constructNotes(noteMap)

    Scheduler.get().start()
    outletPort.loopSequence(4)

    // actual events happen a bit later than the scheduling
    jest.advanceTimersByTime(0)

    expect(ch.sendNotes).toHaveBeenCalledTimes(1)
    expect(ch.sendNotes).toHaveBeenLastCalledWith([
      [
        new Time(1),
        {
          pitch: 60,
          vel: 100,
          dur: 1,
        },
      ],
      [
        new Time(3),
        {
          pitch: 67,
          vel: 100,
          dur: 2,
        },
      ],
    ])

    jest.advanceTimersByTime(Time.unitInMillis * 16) // 1 in 8th division
    expect(ch.sendNotes).toHaveBeenCalledTimes(2)
  })

  it(`can loop sequence & fire events on each loop`, () => {
    const ch: MidiCh = {
      sendNotes: jest.fn(),
    }
    const outlet = new MidiChOutlet(ch)
    const generator = new core.SequenceGenerator({
      sequence: {
        fillStrategy: 'fixed',
        division: 16,
        length: 16,
      },
    })
    const outletPort = outlet.assignGenerator(generator)
    const note = {
      pitch: 60,
      vel: 100,
      dur: 1,
    } as const
    const noteMap: SequenceNoteMap = {
      0: [note],
    }
    generator.constructNotes(noteMap)

    const elapsedHandler = jest.fn()
    const endedHandler = jest.fn()

    Scheduler.get().start()
    outletPort.loopSequence(2).onElapsed(elapsedHandler).onEnded(endedHandler)

    // 1st loop starts
    jest.advanceTimersByTime(0)
    expect(ch.sendNotes).toHaveBeenCalledTimes(1)
    expect(ch.sendNotes).toHaveBeenLastCalledWith([[new Time(1), note]])
    expect(elapsedHandler).toHaveBeenCalledTimes(0)

    /// 2nd loop starts
    jest.advanceTimersByTime(Time.unitInMillis * 16)
    expect(ch.sendNotes).toHaveBeenCalledTimes(2)
    expect(ch.sendNotes).toHaveBeenLastCalledWith([[new Time(16 + 1), note]])
    expect(elapsedHandler).toHaveBeenCalledTimes(1)

    // 2nd loop ends & start next loops
    jest.advanceTimersByTime(Time.unitInMillis * 16)
    expect(ch.sendNotes).toHaveBeenCalledTimes(3)
    expect(ch.sendNotes).toHaveBeenLastCalledWith([[new Time(16 * 2 + 1), note]])
    expect(endedHandler).toHaveBeenCalledTimes(1)

    jest.advanceTimersByTime(Time.unitInMillis * 16)
    expect(ch.sendNotes).toHaveBeenCalledTimes(4)
    expect(ch.sendNotes).toHaveBeenLastCalledWith([[new Time(16 * 3 + 1), note]])
  })
})
