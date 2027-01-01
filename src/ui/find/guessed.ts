/** Guesses that matter to somebody using the card: where the part or its bolt is, a route, a size to buy, whether the car has it.
 * Shown beside the place on the card. Every other guess is named only under "How we know". */
const LIST: Record<string, string> = {
  'Position estimated': 'thermostat ecu fuseBox hvMatrix hvDrain hvFeet bonnetRelease headlampAdjusters sidelightBulb acLow acHigh acSwitch horn canister crankSensor camSensor coolantSensor knockSensor oilSwitch mapSensor pedalSensor o2Rear absFront absRear brakeSwitch gbFiller gbDrain gbSealingScrew gbSetScrew gbShiftCoverBolt gbReverseForkBolt gbLockCamBolt gbRollerBolt gbVssBolt gbBreatherClamp gbBreatherBracketBolt gbHarnessStay gbFluidDamper gbFluidBracket gbHeatCoverBolt gbDowel8 gbDowelEngine bonnetStops doorHinges checkStrap doorBoot striker jambPlugs pillarCover',
  'Number and position estimated': 'gbFluidBolt',
  'Position of one bolt estimated': 'engineMount gbLowerPlateBolt',
  'Exact spot at the front estimated': 'trolleyPoints',
  'Route estimated': 'absFrontLead absRearLead brakePipes hvCables gbBreather bonnetCable',
  'Route of the thin pipe estimated': 'acPipes',
  'Which nut serves which wheel estimated': 'brakePipeNuts',
  'Route of the fuel lines estimated': 'tank',
  'Route of the hose estimated': 'servo purgeValve washerBottle',
  'Route of the cable estimated': 'eps hvSensor o2Front',
  'Colours and some routes estimated': 'loom',
  'Routes and size estimated': 'hvHoses',
  'Which plug is for which bulb estimated': 'rearLoom',
  'Layout estimated': 'fuseBoxCabin',
  'Number of screws estimated': 'hvMatrixCover',
  'Width and offset estimated': 'wheel',
  'Thickness estimated': 'gbShimMain gbShimDiff',
  'Your car may not have a lock here': 'fuelCap',
  'Your car may not have a mirror in the passenger’s visor': 'sunvisors',
}
export const GUESSED = new Map(Object.entries(LIST).flatMap(([tag, ids]) => ids.split(' ').map(id => [id, tag] as const)))

const pick = (note: string, what: RegExp) => { const all = note.split(/(?<=[.!?])\s+/), hit = (s: string) => what.test(s); return { open: all.filter(hit).join(' '), rest: all.filter(s => !hit(s)).join(' ') } }
/** A warning must not wait behind "How we know": those sentences of the note go into the open part of the card, the rest stays in the fold. */
export const warned = (note: string) => pick(note, /do not|never|check by VIN|use the list|by the workshop manual|not marked/i)
/** What a set of marks leaves out. Shown in the list of fixings itself: somebody who takes out the marked clips and pulls would break the trim. */
export const left = (note: string) => pick(note, /not marked|may not have/).open
