/** Changing the pollen filter, step by step. Data only: the jobs' screen shows it. */
export interface JobStep {
  id: string
  title: string
  text: string
  /** Id in the finder */
  part: string
  /** State of the car once this step is done: scene/interior/dash/glove.ts */
  move?: { glove: 0 | 1 | 2 | 3 | 4 }
  warnings?: string[]
  level: 'sourced' | 'derived' | 'estimated'
  /** Keys of the job's `sources` */
  sources: string[]
  /** What is not certain */
  note?: string
}
export interface Job {
  id: string; title: string; part: string; tools: string[]; warnings: string[]
  sources: Record<string, { name: string; url?: string; page?: string; car: string }>
  steps: JobStep[]
  /** What no source settles */
  unknown?: string[]
}
const CAR = 'Jazz for Europe, 2002 on.', WEB = 'http://www.hondafitjazz.com/manual/A00/HTML/00/'
export const POLLEN_FILTER: Job = {
  id: 'pollenFilter', title: 'Change the pollen filter', part: 'hvFilter',
  tools: [],
  warnings: ['Airbag parts sit in this area. Honda says to read its airbag precautions before you start. Do not pull at or unplug anything yellow.'],
  sources: {
    filter: { name: 'Honda workshop manual', page: 'Dust and Pollen (A/C) Filter Replacement', url: WEB + 'SAA2E00G24100022401KBAT00.HTML', car: CAR },
    box: { name: 'Honda workshop manual', page: 'Inner Glove Box Removal/Installation', url: WEB + 'SAA2E00J26220230101KDAT10.HTML', car: CAR },
    list: { name: 'UK parts list, group 85373', car: 'This car' },
    wix: { name: 'WIX, filter WP9216', car: 'Listed for Honda 80291-SAA-E01' },
  },
  steps: [
    { id: 'lid-open', title: 'Open the glovebox', text: 'Open the lid and empty the box behind it.', part: 'glovebox', move: { glove: 1 }, level: 'derived', sources: ['box'], note: 'The manual only says to open the lid.' },
    { id: 'inner-out', title: 'Take out the inner box', text: 'Pull the box gently towards you until its 6 clips let go.', part: 'gloveInner', move: { glove: 2 }, level: 'sourced', sources: ['box'], warnings: ['Take care not to scratch the dashboard. If you have to prise, wrap the screwdriver\'s tip in tape.'] },
    { id: 'tray-out', title: 'Slide out the filter tray', text: 'Undo the clip at each end of the pale tray, then slide it straight out towards you.', part: 'hvFilterTray', move: { glove: 3 }, level: 'derived', sources: ['filter', 'list'], note: 'The clips and the way it slides are read from the manual\'s drawing.' },
    { id: 'old-out', title: 'Lift out the old filter', text: 'Lift the filter off the tray. Keep it level, so that the dirt stays on it.', part: 'hvFilter', move: { glove: 4 }, level: 'derived', sources: ['filter'], note: 'Tip.' },
    { id: 'new-in', title: 'Lay in the new filter', text: 'Lay the new filter on the tray with the arrows on its edge pointing down. It is 177 x 184 x 30 mm, Honda number 80291-SAA-E01.', part: 'hvFilter', move: { glove: 3 }, level: 'derived', sources: ['filter', 'list', 'wix'], note: 'The arrows are in the manual\'s drawing. The size is a filter maker\'s.' },
    { id: 'tray-in', title: 'Push the tray back', text: 'Slide the tray in until the clip at each end holds.', part: 'hvFilterTray', move: { glove: 2 }, level: 'derived', sources: ['filter'], note: 'The manual says to refit in the reverse order.' },
    { id: 'inner-in', title: 'Refit the inner box', text: 'Guide the rib on the back of the box into its holder on the beam behind the dash, then press the box home on its 6 clips.', part: 'gloveInner', move: { glove: 1 }, level: 'sourced', sources: ['box'] },
    { id: 'lid-shut', title: 'Shut the glovebox', text: 'Shut the lid. Switch the fan on and check that air comes out as it should.', part: 'glovebox', move: { glove: 0 }, level: 'derived', sources: ['box'], note: 'Tip.' },
  ],
  unknown: ['Your car may differ in small details from the manual.'],
}
/** How often, for whoever shows the job */
export const POLLEN_INTERVAL = { text: 'Every 30,000 km (18,000 miles) or 12 months, whichever comes first. Sooner if less air comes out than usual.', source: 'filter' as const }
