import { GeneratorConf, SequenceGenerator } from '@mgnr/core'
import { makePermanent } from './permanent/permanent'
import { convertToMini } from './convert/converter'

export class StrudelSequenceGenerator extends SequenceGenerator {
  // TODO: define util methods to be used in strudel repl

  /**
   * get the actual pattern using repl-bound mini function
   *
   * @returns strudel's Pattern
   */
  public get pattern(): unknown {
    const miniEval = (window as any).mini
    if (miniEval == undefined) throw new Error(`mini function not found`)
    return miniEval(convertToMini(this.sequence))
  }

  public get pat() {
    return this.pattern
  }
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
