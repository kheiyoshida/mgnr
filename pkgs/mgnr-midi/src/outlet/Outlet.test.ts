import { MidiCh, MidiChOutlet } from './Outlet'
import { ConcreteNote } from './Note'
import { Scheduler, Time } from '../schedule'

describe(`${MidiChOutlet.name}`, () => {
  it(`sends note signals to midi channel with converted timings`, () => {
    Scheduler.get().start()
    const ch: MidiCh = {
      sendNotes: jest.fn(),
    }
    const outlet = new MidiChOutlet(ch)

    const note: ConcreteNote = {
      pitch: 60,
      vel: 100,
      dur: 1,
    }
    const time = new Time(2)
    outlet.sendNote([[time, note]])

    expect(ch.sendNotes).toHaveBeenCalledWith([
      {
        time: new Time(2),
        pitch: note.pitch,
        vel: note.vel,
      },
      {
        time: new Time(3), // with duration
        pitch: note.pitch,
        vel: 0,
      },
    ])
  })
})
