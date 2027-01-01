import type { Opening } from '../../store'
import type { Job, JobStep } from '../jobs/pollenFilter'

export type V3 = [number, number, number]
export type Level = JobStep['level']
export type Door = 'FR' | 'FL'
/** Which meshes of a finder entry are meant: all of them, those on one side, those by name, those inside boxes, or by their order in the part. */
export interface Piece { of: string; side?: 'L' | 'R'; names?: string[]; /** meshes that stay on the car */ skip?: string[]; /** what to call it once it is off, if not by its card */ label?: string; in?: [number, number, number, number, number, number][]; nth?: number[]; /** the one on this door */ panel?: Door; /** with `panel`: the group of this name on that door, for what the finder knows only by its place on the shut door */ whole?: string; /** leave out what belongs to these finder entries, which lies in the same place */ not?: string[] }
/** One screen. `text` says one thing to do on the way off, `fit` the same thing on the way back. */
export interface TakeStep {
  id: string; text: string; fit: string
  /** ids in data/fixings.ts that this step undoes */ fix?: string[]
  /** where those are, in words: for the saved page, which has no picture */ where?: string
  /** fixings that a source counts and the model does not mark */ more?: { n: number; kind: 'clip' | 'screw' | 'bolt' | 'nut'; what: string; /** they let go when the part is pulled */ pull?: true }[]
  /** plugs, pipes and cables that come off here */ plugs?: string[]
  /** what leaves the car with this step */ off?: Piece[]
  /** the way it comes out, car axes */ out?: V3
  /** seen from, and what to look at: the marks of the step if left out */ from: V3; look?: [number, number, number, number, number, number]
  /** how wide the view is, degrees */ fov?: number
  /** work on an open door: `look`, `from`, `out` and the marks are given for the shut door and swing with it */ ride?: Door
  /** doors and lids open from this step on */ open?: Opening[]
  /** how far the glovebox is taken apart once this step is done */ glove?: 0 | 1 | 2 | 3 | 4
  /** besides those the fixings name */ tools?: string[]
  hands?: 2; under?: true
  /** a step of the way back only, such as trying the lights before they are covered up. It stands where it is passed on the way back */ only?: 'on'
  /** said in plain sight, under the step */ tip?: string; /** the same, but only on the way off */ tipOff?: string
  warnings?: string[]; /** only on the way off */ warnOff?: string[]
  /** `text` says all there is to say about its fixings, so they are listed in one line per kind */ quiet?: true
  level: Level; sources: string[]
}
export interface TakePart {
  id: string; name: string
  /** its card in the finder */ card: string
  /** in the list of what people often fetch: the two sides share one line */ pair?: string; side?: 'left' | 'right'
  /** not a part to fetch: work that comes before others */ helper?: true; /** what it is called on the way back */ nameOn?: string; /** why it comes first, for the job page */ why?: string
  /** its safety notice is shown too, because the job goes past it (ui/find/targets.ts, careOf) */ near?: string[]
  /** takeoff ids that have to be off before this one can be */ first: string[]
  steps: TakeStep[]
  /** fixings of the finder entries below have to be in a step, on this part's side. Those that need not are named with the reason */
  holds: string[]; leave?: Record<string, string>
  drain?: string
  /** tools for this part with their sizes, from research/numbers-fasteners.md. Without it they follow from the steps */ bring?: string[]
  keep: string[]
  /** rows of its card in data/numbers.ts, by the start of their name */ num?: string[]
  /** before you pay */ buy: string[]
  /** after refitting */ check: string[]
  unknown: string[]
  /** what a flat battery means for this job */ flat?: string
}
export type Sources = Job['sources']
