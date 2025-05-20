import { Time } from './Time'

export type EventDefinition = {
  time: Time
  callback: () => void
}

export abstract class SchedulerEvent {
  public readonly time: Time

  protected constructor(time: Time | number) {
    if (time instanceof Time) {
      this.time = time
    } else {
      this.time = new Time(time)
    }
  }

  abstract invoke(): void

  abstract isIdentical(other: SchedulerEvent): boolean

  /**
   * returns sort flag on if this should be prioritised over the other in scheduling
   * @param other
   */
  abstract isPriorTo(other: SchedulerEvent): number
}

export class ScheduledCallbackEvent extends SchedulerEvent {
  constructor(time: Time | number, callback: () => void) {
    super(time)
    this._callback = callback
  }

  private readonly _callback: () => void

  invoke() {
    this._callback()
  }

  isIdentical(): boolean {
    return false
  }

  isPriorTo(other: SchedulerEvent): number {
    if (other instanceof MidiMessageEvent) return -1
    return 0
  }
}

export enum MidiMessageType {
  NoteOn = 0,
  NoteOff = 1,
  CC = 2,
}

export abstract class MidiMessageEvent extends SchedulerEvent {
  public readonly messageType: MidiMessageType

  protected constructor(time: Time | number, messageType: MidiMessageType) {
    super(time)
    this.messageType = messageType
  }

  isPriorTo(other: SchedulerEvent): number {
    if (other instanceof ScheduledCallbackEvent) return 1
    if (other instanceof MidiMessageEvent) {
      if (this.messageType === other.messageType) return 0
      else return this.messageType < other.messageType ? -1 : 1
    }
    return 0
  }
}
