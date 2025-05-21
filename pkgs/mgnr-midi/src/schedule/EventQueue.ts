import { SchedulerEvent } from './Event'
import { Time } from './Time'

export class EventQueue {
  private queue: SchedulerEvent[] = []

  push(...events: SchedulerEvent[]) {
    for(let i = 0; i < events.length; i++) {
      if (this.queue.some(e => e.isIdentical(events[i]))) continue
      this.queue.push(events[i])
    }
    this.queue.sort((a, b) => {
      if (a.time.isBefore(b.time)) return -1
      if (a.time.isAfter(b.time)) return 1
      return a.isPriorTo(b)
    })
  }

  retrieve(until: Time): SchedulerEvent[] {
    let i = 0
    if (this.queue.length === 0) return []

    while (i < this.queue.length && this.queue[i].time.isOrBefore(until)) {
      i++
    }
    return this.queue.splice(0, i)
  }
}
