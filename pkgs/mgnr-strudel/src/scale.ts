import { Scale, ScaleConf } from '@mgnr/core'
import { makePermanent, PermanentId } from './utils/permanent'

export function makeScale(id: PermanentId, scaleConf: ScaleConf): Scale {
  return makePermanent(
    id,
    () => new Scale(scaleConf),
    (s) => s.modulate(scaleConf)
  )
}

/**
 * map sample name to midi number
 */
type SampleNameMap = Record<string, number>

export class SampleNameMapper {
  private inverseMap: Record<number, string> = {}
  constructor(private readonly map: SampleNameMap) {
    for (const [sampleName, midiNum] of Object.entries(this.map)) {
      this.inverseMap[midiNum] = sampleName
    }
  }
  public toMidi(sampleName: string): number {
    return this.map[sampleName]
  }
  public toSample(midiNum: number): string {
    return this.inverseMap[midiNum]
  }
  public get allMidiNums() {
    return Object.values(this.map).map(n => n)
  }
}

export class SampleScale extends Scale {
  constructor(public readonly mapper: SampleNameMapper) {
    const midi = mapper.allMidiNums
    super(midi)
  }
}

export function makeSampleScale(id: PermanentId, soundList: string[]): Scale {
  const map: SampleNameMap = Object.fromEntries(soundList.map((s, i) => [s, 60 + i]))
  const mapper = new SampleNameMapper(map)
  return new SampleScale(mapper)
}
