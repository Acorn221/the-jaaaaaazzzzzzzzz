import type { PartRef } from '../../data/rebuild'
/** Parts whose modelled shape does not yet show the marked face as Honda draws it, so no arrow is put on them. The step says so in words. */
export const UNDRAWN = new Set<PartRef>(['gbCollar2'])
