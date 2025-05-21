import { MidiEventBase, SchedulerEvent } from './Event'
import { Clock } from './Clock'
import { Time } from './Time'
import { EventQueue } from './EventQueue'

export class Scheduler {
  static #singleton?: Scheduler

  /**
   * get singleton for Scheduler
   */
  static get(): Scheduler {
    if (!Scheduler.#singleton) {
      Scheduler.#singleton = new Scheduler()
    }
    return Scheduler.#singleton
  }

  private clock: Clock
  private constructor() {
    this.clock = new Clock(this.invokeEvents.bind(this))
  }

  static dispose() {
    Scheduler.#singleton = undefined
  }

  get currentTime(): Time {
    return this.clock.currentTime
  }

  private eventQueue = new EventQueue()

  scheduleEvents(...events: SchedulerEvent[]): void {
    this.eventQueue.push(...events)
  }

  start() {
    this.invokeEvents()
    this.clock.start()
  }

  private lookAheadTime = new Time(1)

  /**
   * it sets a small window between midi message events
   * so that multiple midi messages won't come to the source at the same time.
   *
   * set this in milliseconds when audio stops briefly (means temporary CPU spike)
   */
  static multiEventsBufferInterval = 0

  private invokeEvents() {
    const now = this.currentTime
    const lookAhead = now.add(this.lookAheadTime.index)
    const events = this.eventQueue.retrieve(lookAhead)
    if (events.length === 0) return

    let currentTargetTime = events[0].time.index
    let accumulatedWindow = 0
    for (const event of events) {
      if (event.time.isOrBefore(now)) {
        event.invoke()
        continue
      }

      if (event.time.index !== currentTargetTime) {
        currentTargetTime = event.time.index
        accumulatedWindow = 0
      }

      // invoke the event at the timing
      const diff = event.time.index - now.index
      setTimeout(() => event.invoke(), diff * (Time.unitInMillis + accumulatedWindow))

      // midi messages should avoid rushing at the same time
      if (event instanceof MidiEventBase) {
        accumulatedWindow += Scheduler.multiEventsBufferInterval
      }
    }
  }
}
