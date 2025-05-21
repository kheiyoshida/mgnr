import { LayeredMidiChannelGroup, MidiChannel } from './Channel'
import { MidiPort } from './Port'
import { mockOutputPorts } from '../__tests__/mock'
import { NoteSignal } from '../outlet'
import { Time } from '../schedule'

jest.mock('easymidi')
beforeAll(mockOutputPorts)

describe(`${MidiChannel.name}`, () => {
  it(`can be created with midi port & channel number`, () => {
    const port = new MidiPort('midi port 1')
    const chNumber = 1
    const ch = new MidiChannel(port, chNumber)
    expect(ch.chNumber).toBe(chNumber)
  })
  it(`can send note to the midi channel output`, () => {
    const port = new MidiPort('midi port 1')
    const ch = new MidiChannel(port, 1)

    const mes1: NoteSignal = {
      pitch: 60,
      vel: 100,
      time: new Time(0),
    }
    const mes2: NoteSignal = {
      pitch: 60,
      vel: 0,
      time: new Time(1),
    }
    const spySchedule = jest.spyOn(port, 'scheduleNotes')

    ch.sendNotes([mes1, mes2])

    expect(spySchedule).toHaveBeenCalledWith([
      {
        midi: {
          velocity: 100,
          note: 60,
          channel: ch.chNumber - 1,
        },
        time: mes1.time,
      },
      {
        midi: {
          velocity: 0,
          note: 60,
          channel: ch.chNumber - 1,
        },
        time: mes2.time,
      },
    ])
  })
})

describe(`${LayeredMidiChannelGroup.name}`, () => {
  it(`can send note to different midi channels depending on its pitch`, () => {
    const port = new MidiPort('midi port 1')
    const midiChGroup = new LayeredMidiChannelGroup(port, [
      [1, 20, 60],
      [2, 61, 120],
    ])
    const spySchedule = jest.spyOn(port, 'scheduleNotes')

    const mes1: NoteSignal = {
      time: new Time(0),
      pitch: 34,
      vel: 100,
    }
    const mes2: NoteSignal = {
      time: new Time(2),
      pitch: 34,
      vel: 0,
    }
    const mes3: NoteSignal = {
      time: new Time(2),
      pitch: 80,
      vel: 100,
    }
    const mes4: NoteSignal = {
      time: new Time(4),
      pitch: 80,
      vel: 0,
    }
    midiChGroup.sendNotes([mes1, mes2, mes3, mes4])

    expect(spySchedule).toHaveBeenCalledWith([
      {
        midi: {
          velocity: 100,
          note: 34,
          channel: 0,
        },
        time: mes1.time,
      },
      {
        midi: {
          velocity: 0,
          note: 34,
          channel: 0,
        },
        time: mes2.time,
      },
      {
        midi: {
          velocity: 100,
          note: 80,
          channel: 1, // select final channel by pitch
        },
        time: mes3.time,
      },
      {
        midi: {
          velocity: 0,
          note: 80,
          channel: 1,
        },
        time: mes4.time,
      },
    ])
  })

  it(`can send notes to multiple channels if layers overlapping`, () => {
    const port = new MidiPort('midi port 1')
    const midiChGroup = new LayeredMidiChannelGroup(port, [
      [1, 20, 80],
      [2, 60, 120],
    ])
    const spySchedule = jest.spyOn(port, 'scheduleNotes')
    const mes1: NoteSignal = {
      time: new Time(0),
      pitch: 70,
      vel: 100,
    }
    const mes2: NoteSignal = {
      time: new Time(2),
      pitch: 70,
      vel: 0,
    }
    midiChGroup.sendNotes([mes1, mes2])

    expect(spySchedule).toHaveBeenCalledWith([
      {
        midi: {
          velocity: 100,
          note: 70,
          channel: 0,
        },
        time: mes1.time,
      },
      {
        midi: {
          velocity: 100,
          note: 70,
          channel: 1, // channel 2 too
        },
        time: mes1.time,
      },
      {
        midi: {
          velocity: 0,
          note: 70,
          channel: 0,
        },
        time: mes2.time,
      },
      {
        midi: {
          velocity: 0,
          note: 70,
          channel: 1, // channel 2 too
        },
        time: mes2.time,
      },
    ])
  })
})
