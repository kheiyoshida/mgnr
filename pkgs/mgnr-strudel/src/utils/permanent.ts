
/**
 * id in strudel repl environment.
 * by assigning id to permanent, we can prevent repl from evaluating it again
 */
export type PermanentId = string | number

// TODO: scan unused permanents if it can grow too large
const permanentMap = new Map()

export const makePermanent = <T>(
  id: PermanentId,
  create: () => T,
  update: (registered: T) => void
): T => {
  if (!permanentMap.has(id)) {
    const thing = create()
    permanentMap.set(id, thing)
    return thing
  } else {
    const registered = permanentMap.get(id)!
    update(registered)
    return registered
  }
}
