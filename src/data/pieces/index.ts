import type { Box } from '../../ui/find/places'
import { BAY } from './bay'
import { BODY } from './body'
import { CABIN } from './cabin'
import { ENGINE } from './engine'
import { UNDER } from './under'

/** Where the piece behind one part number sits, so that its row on a card can show it on the car. One of:
    `cut`: boxes in car axes, metres (x forward, y up, z right), just round the piece as it is drawn; `names` limits them to meshes of those names, and alone takes whole meshes; `part` limits either to what is drawn as part of these cards;
    `card`: another card that is this very piece; `fix`: fixings by id, from data/fixings;
    `says`: it is not drawn, so only words, such as "Inside the caliper, behind the piston". `at` with `says`: a card or boxes of what it sits in or on, which is lit instead.
    `guess`: which drawn piece it is, or where it sits, is a guess. */
export interface Piece { cut?: Box[]; names?: string[]; part?: string[]; card?: string; fix?: string[]; says?: string; at?: string | Box[]; guess?: boolean }
/** Card, then part number as in data/numbers.ts. The first row of a card needs no entry if it is the whole card. */
export type Pieces = Record<string, Record<string, Piece>>
const ALL: Pieces = { ...ENGINE, ...BAY, ...UNDER, ...CABIN, ...BODY }
export const pieceOf = (card: string, number: string): Piece | undefined => ALL[card]?.[number]
export const PIECES = ALL
