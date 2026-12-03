import { GeneratorConf, SequenceGenerator } from '@mgnr/core'
import { makePermanent } from './utils/permanent'
import { convertToMini } from './convert/mini'
import { convertToPattern } from './convert/pattern'
import { SampleScale } from './scale'

export class StrudelSequenceGenerator extends SequenceGenerator {
  /**
   * get the actual pattern using repl-bound mini function
   *
   * @returns strudel's Pattern
   */
  public get pattern(): unknown {
    const miniLayers = convertToMini(
      this.sequence,
      this.scale instanceof SampleScale ? this.scale.mapper : undefined
    )
    console.log(miniLayers)
    return convertToPattern(miniLayers)
  }

  public get pat() {
    return this.pattern
  }

  // TODO: define util methods to be used in strudel repl
}

/**
 * create a permanent reference to sequence generator in strudel repl environment.
 *
 * ```js
 * const g1 = gen('g1', { scale: s1, sequence: { ... } })
 * ```
 * @param id
 * @param conf
 */
export const gen = (id: string, conf?: GeneratorConf): StrudelSequenceGenerator => {
  return makePermanent(
    id,
    () => new StrudelSequenceGenerator(conf ?? {}),
    (registered) => {
      if (conf) registered.updateConfig(conf)
    }
  )
}
