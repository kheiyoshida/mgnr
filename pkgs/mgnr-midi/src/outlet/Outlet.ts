import { Outlet, SequenceGenerator } from 'mgnr-core'
import { MidiChOutletPort } from './OutletPort'
import { ConcreteNoteAtTime, NoteSignal } from './Note'

export type MidiCh = {
  sendNotes(notes: NoteSignal[]): void
}

export class MidiChOutlet extends Outlet<MidiCh> {
  sendNote(concreteNotes: ConcreteNoteAtTime[]): void {
    const signals = concreteNotes.flatMap((noteAtTime) => {
      const [time, note] = noteAtTime
      return [
        {
          time: time,
          pitch: note.pitch,
          vel: note.vel,
        },
        {
          time: time.add(note.dur), // treat dur in time unit
          pitch: note.pitch,
          vel: 0,
        },
      ]
    })
    this.inst.sendNotes(signals)
  }

  assignGenerator(generator: SequenceGenerator) {
    return new MidiChOutletPort(this, generator)
  }
}

