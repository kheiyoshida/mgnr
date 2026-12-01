import { Scale, ScaleConf } from '@mgnr/core'
import { makePermanent, PermanentId } from './permanent/permanent'

export function makeScale(id: PermanentId, scaleConf: ScaleConf): Scale {
  return makePermanent(
    id,
    () => new Scale(scaleConf),
    (s) => s.modulate(scaleConf)
  )
}
