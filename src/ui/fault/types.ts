/** What data/circuits.json holds. Explained in research/circuits.md. */
export type Level = 'certain' | 'likely' | 'unknown'
export interface Fact<T> { v: T | null; level: Level; src: string[]; note?: string }
interface Known { level: Level; src: string[]; note?: string }
export interface Cabin extends Known { key: string; no: number; amps: number | null; ampsAll?: number[] }
export interface FuseStep extends Known { box: 'bonnet' | 'cabin'; key?: string; no?: number; amps?: number | null; ampsAll?: number[]; byLayout?: { '29'?: Cabin; '23'?: Cabin }; lid: string | null; wire: string | null; job: string; /** On the 29-number cover it is one of these */ candidates29?: number[] }
export interface Circuit {
  id: string; name: string; group: string; words: string[]
  fuses: FuseStep[]; relays: ({ id: string } & Known)[]; relaysNote?: string
  sameFuse: { fuse: string; circuits: string[]; text: string }[]
  switch: Fact<string>
  plugs: ({ at: string; ways: number | null; wires: { colour: string; job: string }[]; wiresFrom?: string; moreWires?: boolean } & Known)[]
  earths: ({ id: string | null } & Known)[]
  route: { runs: string[]; words: string; level: Level; src: string[] }
  causes: { v: string; level: Level; src: string[] }[]
  notHome?: Hard; homeRepair?: boolean; /** Red, on every step */ warning?: string; note?: string; checkLid: boolean
}
export type Hard = 'airbag' | 'abs' | 'steering' | 'fuel' | 'immobiliser' | 'throttle' | 'several'
export interface Fuse extends Known { amps: number | null; amps_level: Level; ampsAll?: number[]; feeds: string[]; circuits: string[]; wire: string | null; lid: string | null; /** Red, in place of how to pull it */ warning?: string }
export interface Relay extends Known { name: string; box: string | null; position: string | null; slot?: string | null; does: string; part: string | null; sameAs: string[] }
export interface Run extends Known { name: string; area?: string; passes: string[]; cut: string[]; wires: { colour: string; job: string }[]; plugs: string[]; harness: string | null; repairPlug: Fact<string> | null; notHome?: Hard; homeRepair?: boolean; replaceWhole?: boolean; moreWires?: boolean }
export interface Data {
  sources: Record<string, string>; circuits: Circuit[]; fuses: Record<string, Fuse>; relays: Record<string, Relay>
  earths: Record<string, { where: string | null; run: string | null } & Known>; runs: Record<string, Run>
  buy: { what: string; part: string; fits: string; level: Level; src: string[] }[]
  conflicts: { id: string; topic: string; a: string; b: string; matters: string; showCheckLid: boolean; src: string[] }[]
  rules: string[]
  swapTest: { relays: string[]; text: string; level: Level; src: string[] }
  identify: { box29: string; box23: string; test: string; src: string[] }
}
