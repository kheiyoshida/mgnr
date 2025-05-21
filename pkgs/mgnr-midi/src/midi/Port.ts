import easymidi from 'easymidi'
import { MidiNote, MidiNoteSchedule } from './types'
import { MidiEventBase, MidiMessageType, SchedulerEvent } from '../schedule/Event'
import { Scheduler, Time } from '../schedule'

export class PortNotFoundError extends Error {
  constructor(portName: string, availablePorts: string[]) {
    super(`Output port ${portName} is not available. Available ports are: ${availablePorts.join(`, `)}`)
  }
}

export class MidiMessageEvent extends MidiEventBase {
  public readonly note: MidiNote
  public readonly output: easymidi.Output

  constructor(output: easymidi.Output, time: Time, note: MidiNote) {
    const message = note.velocity === 0 ? MidiMessageType.NoteOff : MidiMessageType.NoteOn
    super(time, message)
    this.note = note
    this.output = output

    // finalise the send procedure
    if (this.messageType === MidiMessageType.NoteOn) {
      this.send = () => this.output.send('noteon', this.note)
    } else if (this.messageType === MidiMessageType.NoteOff) {
      this.send = () => this.output.send('noteoff', this.note)
    } else throw new Error(`send not finalised`)
  }

  private readonly send: () => void

  invoke(): void {
    this.send()
  }

  isIdentical(other: SchedulerEvent): boolean {
    if (!(other instanceof MidiMessageEvent)) return false
    return (
      this.time.is(other.time) &&
      this.note.channel === other.note.channel &&
      this.note.note === other.note.note &&
      this.note.velocity === other.note.velocity
    )
  }

  toString() {
    return `time: ${this.time.index} channel:${this.note.channel} note:${this.note.note} velocity:${this.note.velocity}`
  }
}

export class MidiPort {
  readonly portName: string
  readonly output: easymidi.Output
  readonly scheduler: Scheduler = Scheduler.get()

  constructor(portName: string, allNotesOffOnExit = true) {
    const availablePorts = easymidi.getOutputs()
    if (!availablePorts.includes(portName)) {
      throw new PortNotFoundError(portName, availablePorts)
    }
    this.portName = portName
    this.output = new easymidi.Output(portName)

    if (allNotesOffOnExit) {
      this.configureExitHandlers()
    }
  }

  scheduleNotes(notes: MidiNoteSchedule[]): void {
    const events = notes.map(note => new MidiMessageEvent(this.output, note.time, note.midi))
    this.scheduler.scheduleEvents(...events)
  }

  /**
   * configure exit process to send note off signals to all notes/channels
   * to prevent hung midi signals.
   */
  configureExitHandlers() {
    process.on('exit', () => this.#allNotesOff())
    process.on('SIGINT', () => {
      this.#allNotesOff()
      process.exit()
    })
    process.on('uncaughtException', (err) => {
      // eslint-disable-next-line no-console
      console.error(err)
      this.#allNotesOff()
      process.exit(1)
    })
  }

  #allNotesOff() {
    for (let channel = 0; channel < 16; channel++) {
      for (let note = 0; note < 128; note++) {
        this.output.send('noteoff', {
          note,
          velocity: 0,
          channel: channel as easymidi.Channel,
        })
      }
    }
  }
}
