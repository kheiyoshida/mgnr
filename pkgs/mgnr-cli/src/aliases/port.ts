import { MidiChOutlet, MidiChOutletPort } from 'mgnr-midi'
import { Loggable, LogItem } from '../stream/types'
import { CliSequenceGenerator } from './generator'

export class CliMidiChOutlet extends MidiChOutlet {
  override assignGenerator(generator: CliSequenceGenerator): CliMidiChOutletPort {
    return new CliMidiChOutletPort(this, generator)
  }
}

export class CliMidiChOutletPort extends MidiChOutletPort implements Loggable {
  constructor(
    readonly outlet: CliMidiChOutlet,
    readonly generator: CliSequenceGenerator
  ) {
    super(outlet, generator)
  }

  get logState(): LogItem {
    return {
      _: this.logName,
      loop: this.numOfLoops,
      onElapsed: this.events.elapsed ? this.events.elapsed.toString() : '-',
      onEnded: this.events.ended ? this.events.ended.toString() : '-',
    }
  }

  logName: string = 'port'
}
