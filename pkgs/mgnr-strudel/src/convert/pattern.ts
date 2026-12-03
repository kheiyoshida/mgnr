import { convertToMini } from './mini'

/**
 * `stack`-able pattern layer defined in mini notation
 * to be evaluated by strudel's functions
 */
export type MiniPatternLayer = {
  /**
   * mini notation style string. to be evaluated by strudel's `mini` function
   */
  notes: string,

  /**
   * duration of notes for each note. to be evaluated by strudel's `clip` function.
   * (note: we're not using the @ notation as we want to preserve the entire pattern's length at the end of patterns)
   */
  noteDuration: number,

  /**
   * velocity of notes in mini notation matching the notes' structure. to be evaluated by strudel's `velocity` function
   */
  velocity?: string,
}

export function convertToPattern(miniLayers: MiniPatternLayer[]): any {
  const mini = (window as any).mini
  const stack = (window as any).stack

  return stack(
    ...miniLayers.map(layer => mini(layer.notes).clip(layer.noteDuration)) // TODO: handle velocity
  )
}
