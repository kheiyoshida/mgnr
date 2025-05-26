/* eslint-disable no-console */
import { Scale, ScaleConf } from 'mgnr-midi'
import { Loggable } from '../stream/types'

export class CliScale extends Scale implements Loggable {
  mutateKey(key: ScaleConf['key'], stages = 1) {
    this.modulate({ key }, stages)
  }

  mk(...args: Parameters<typeof CliScale.prototype.mutateKey>) {
    this.mutateKey(...args)
  }

  mutatePref(pref: ScaleConf['pref'], stages = 1) {
    this.modulate({ pref }, stages)
  }

  mp(...args: Parameters<typeof CliScale.prototype.mutatePref>) {
    this.mutatePref(...args)
  }

  moveRange(delta: number) {
    const min = this.pitchRange.min + delta
    const max = this.pitchRange.max + delta
    this.modulate({ range: { min, max } })
  }

  set high(value: number) {
    const min = this.pitchRange.min
    if (value < min) {
      console.warn('lower than min')
      return
    }
    this.modulate({ range: { min, max: value } })
  }

  set low(value: number) {
    const max = this.pitchRange.max
    if (value > max) {
      console.warn('higher than max')
      return
    }
    this.modulate({ range: { min: value, max } })
  }

  mutateRange(min: number, max: number): void
  mutateRange(cb: (min: number, max: number) => [number, number]): void
  mutateRange(cbOrMin: number | ((min: number, max: number) => [number, number]), max?: number) {
    if (max) {
      this.modulate({ range: { min: cbOrMin as number, max } })
    } else {
      const [min, max] = (cbOrMin as any)(this.pitchRange.min, this.pitchRange.max)
      this.modulate({ range: { min, max } })
    }
  }

  mr(min: number, max: number): void
  mr(cb: (min: number, max: number) => [number, number]): void
  mr(cbOrMin: number | ((min: number, max: number) => [number, number]), max?: number){
    this.mutateRange(cbOrMin as any, max as any)
  }

  logName: string = 'scale'

  get logState() {
    return {
      _: this.logName,
      key: this.key,
      preference: this._conf.pref,
      range: `${this.pitchRange.min}-${this.pitchRange.max}`,
      inMod: this.inModulation,
    }
  }
}
