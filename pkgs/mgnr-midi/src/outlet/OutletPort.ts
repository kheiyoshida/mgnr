import { OutletPort } from 'mgnr-core'
import { MidiChOutlet } from './Outlet'
import { Scheduler, Time } from '../schedule'
import { ConcreteNoteAtTime, convertToConcreteNote } from './Note'
import { CallbackEvent, SchedulerEvent } from '../schedule/Event'

export class MidiChOutletPort extends OutletPort<MidiChOutlet> {
  private scheduler = Scheduler.get()

  /**
   * it schedules events ahead of time by this amount.
   * event at time 1 scheduled at time 1 will be scheduled to invoke at time 3 (position 2 + 1 overhead)
   */
  static scheduleOverhead = 1

  public loopSequence(numOfLoops = this.numOfLoops, startTime: number = this.scheduler.currentTime.index) {
    this.numOfLoops = numOfLoops

    const divisionToUnit = Time.unit / this.generator.sequence.division
    const loopLengthInUnits = this.generator.sequence.length * divisionToUnit

    const loopEvents: SchedulerEvent[] = []
    // if the loop is 4, there are 5 points to schedule events
    for (let i = 0; i <= numOfLoops; i++) {
      const point = Number(i)
      const pointTiming = new Time(startTime + i * loopLengthInUnits)

      // onElapsed
      if (point !== 0 && point !== numOfLoops) {
        loopEvents.push(
          new CallbackEvent(
            pointTiming.add(-2), // invoked before the sendSequence so next sequence would reflect config changes
            () => this.handleElapsed(pointTiming, numOfLoops)
          )
        )
      }

      // onEnded
      if (point === numOfLoops) {
        loopEvents.push(
          new CallbackEvent(
            pointTiming.add(-3), // invoke a bit earlier so that next loops can be scheduled up front
            () => this.handleEnded(pointTiming, numOfLoops)
          )
        )
      }

      // send sequence at the timing slightly before each segment start
      if (point !== numOfLoops) {
        loopEvents.push(new CallbackEvent(pointTiming.add(-1), () => this.sendSequence(pointTiming)))
      }
    }
    this.scheduler.scheduleEvents(...loopEvents)
    return this
  }

  private sendSequence(loopStartTiming: Time) {
    const notes: ConcreteNoteAtTime[] = []
    const divisionToUnit = Time.unit / this.generator.sequence.division
    this.generator.sequence.iterateEachNote((note, position) => {
      const concretePosition = divisionToUnit * position
      const concreteNote = convertToConcreteNote(this.generator.scale, note)
      const concreteNoteInUnitTime = {
        ...concreteNote,
        dur: concreteNote.dur * divisionToUnit,
      }
      const timing = loopStartTiming.add(concretePosition + MidiChOutletPort.scheduleOverhead)
      notes.push([timing, concreteNoteInUnitTime])
    })
    this.outlet.sendNote(notes)
  }

  private handleElapsed(timing: Time, loopNth: number) {
    if (!this.events.elapsed) return
    try {
      this.events.elapsed(this.generator, loopNth)
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn(`error caught at onElapsed(): `, (err as Error).message)
      this.events.elapsed = undefined
    }
  }

  private handleEnded(timing: Time, loopNth: number) {
    if (this.events.ended) {
      try {
        this.events.ended(this.generator, loopNth)
      } catch (err) {
        // eslint-disable-next-line no-console
        console.warn(`error caught at onEnded()`, (err as Error).message)
        this.events.ended = undefined
      }
    }
    this.loopSequence(this.numOfLoops, timing.index) // initiate loop again
  }

  /**
   * flush sequence notes and loop events
   */
  public flush(): void {
    this.generator.sequence.deleteEntireNotes()
    this.events.elapsed = undefined
    this.events.ended = undefined
  }
}
