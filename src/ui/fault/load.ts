import type { Data } from './types'
import raw from '../../data/circuits.json'
/** Fetched with the panel only. */
export const DATA = raw as unknown as Data
