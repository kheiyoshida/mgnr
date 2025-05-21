import { IntRange } from 'utils'
import { Note as EasyMidiNote } from 'easymidi'
import { Time } from '../schedule'

export type MidiNote = EasyMidiNote

export type MidiChannelNumber = IntRange<1, 17>

export type MidiNoteSchedule = {
  midi: MidiNote,
  time: Time
}
