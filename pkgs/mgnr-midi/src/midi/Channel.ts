import { MidiPort } from './Port'
import { NoteSignal, MidiCh } from '../outlet'
import { MidiChannelNumber, MidiNote, MidiNoteSchedule } from './types'

export function convertToMidiNote(chNumber: MidiChannelNumber, sig: NoteSignal): MidiNote {
  return {
    velocity: sig.vel,
    note: sig.pitch,
    channel: (chNumber - 1) as MidiNote['channel'],
  }
}

export class MidiChannel implements MidiCh {
  constructor(
    readonly port: MidiPort,
    readonly chNumber: MidiChannelNumber
  ) {}

  sendNotes(signals: NoteSignal[]): void {
    const schedules: MidiNoteSchedule[] = signals.map((s) => ({
      midi: this.convert(s),
      time: s.time,
    }))
    this.port.scheduleNotes(schedules)
  }

  private convert(sig: NoteSignal): MidiNote {
    return convertToMidiNote(this.chNumber, sig)
  }
}

type MidiChGroupPart = [chNumber: MidiChannelNumber, minPitch: number, maxPitdh: number]

/**
 * layered channels bus that send notes to different midi channels depending on pitch.
 * when pitch is within the given part's range (inclusive), it sends note to configured channel
 */
export class LayeredMidiChannelGroup implements MidiCh {
  constructor(
    readonly port: MidiPort,
    readonly group: MidiChGroupPart[]
  ) {}

  sendNotes(messages: NoteSignal[]): void {
    const schedules: MidiNoteSchedule[] = []

    for (const m of messages) {
      const channels = this.#selectChannels(m.pitch)
      for (const channel of channels) {
        schedules.push({
          midi: convertToMidiNote(channel, m),
          time: m.time,
        })
      }
    }
    this.port.scheduleNotes(schedules)
  }

  #selectChannels(pitch: number): MidiChannelNumber[] {
    return this.group.filter((part) => part[1] <= pitch && pitch <= part[2]).map((part) => part[0])
  }
}
