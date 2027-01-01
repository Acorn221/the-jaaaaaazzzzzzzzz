import { POLLEN_FILTER } from '../jobs/pollenFilter'
import { FIXINGS } from '../fixings'
import type { Sources, TakePart, TakeStep, V3 } from './types'

/* How each part comes off, and goes back on. Rules:
   - a step says only what a source or the model shows; its level says which. What nobody knows goes into `more` or `unknown`. A guess has level estimated and no reasons in its text.
   - fixings are named by their id in ../fixings.ts, never described again here.
   - what has to be off first is named in `first`; index.ts works out the whole way from that. */
const EARLY = 'Jazz for Europe, 2002 to 2005 edition. Not confirmed for 2008.', man = (page: string) => ({ name: 'Honda workshop manual, third-party copy', page, car: EARLY })
export const SOURCES: Sources = {
  ...POLLEN_FILTER.sources,
  bumperF: man('Front Bumper Removal/Installation'), bumperR: man('Rear Bumper Removal/Installation'), head: man('Headlight Replacement'), tail: man('Taillight Replacement'),
  hood: man('Hood Opener Cable Replacement'), handle: man('Tailgate Handle Replacement; Tailgate Latch Replacement; Tailgate Lock Cylinder Replacement'), leads: man('Starter Replacement, the steps for the battery leads'),
  wiper: man('Windshield Wiper Motor Replacement'), cowl: man('Cowl Covers Replacement'), coil: man('Ignition Coil Removal/Installation'),
  door: man('Front Door Panel Removal/Installation'),
  mirror: { name: 'Owners on two forums', page: 'fitfreak.net 53436, clubjazz.org 13950', car: 'US cars with the same body, and a UK 2009 Jazz, the next model' },
  mirrorList: { name: 'US Honda parts list, 2008', car: 'US car with the same body' },
  usBumper: { name: 'Honda 2008 US manual', page: 'picture 6359', car: 'US car with the same body' }, usCowl: { name: 'Honda 2008 US manual', page: 'pictures 6392 and 6393', car: 'US car with the same body' },
  usDoor: { name: 'Honda 2008 US manual', page: 'pictures 6090 to 6093', car: 'US car with the same body' }, usMirror: { name: 'Honda 2008 US manual', page: 'pictures 6151 and 6152', car: 'US car with the same body' },
  srs: man('Front Passenger\'s Airbag Replacement'),
  owner: { name: 'A UK owner\'s count, and photos of two cars', car: 'One of them a 2006 1.4; the clips underneath were measured from a photo of a 2007 US car' },
  handbook: { name: 'Honda\'s 2008 US handbook, bulb pages', car: 'US car with the same body' },
  list: { name: 'UK Honda parts list', car: 'This car' },
  practice: { name: 'General workshop practice, not a Honda page', car: 'Any car' },
}
/** On the way back only: the lights are tried while they can still be reached. */
const tryLights = (from: V3, look: [number, number, number, number, number, number], fit = 'Put the key in and try every light in it. Then take the key out again.'): TakeStep => ({ id: 'try', only: 'on', text: '', fit, tip: 'Do this now: once the bumper is on, you have to take it off again to reach the plugs.', from, look, level: 'estimated', sources: ['practice'] })
const both = (ids: string[], s: 'L' | 'R') => ids.map(i => `${i}-${s}`)
const SIDES = [['R', 'right', 'driver\'s'], ['L', 'left', 'passenger\'s']] as const
/** Steps already written for the job "Change the pollen filter": one off, one on. */
const job = (off: string, on: string, rest: Omit<TakeStep, 'id' | 'text' | 'fit' | 'level' | 'sources'> & { fit?: string }): TakeStep => {
  const a = POLLEN_FILTER.steps.find(s => s.id === off)!, b = POLLEN_FILTER.steps.find(s => s.id === on)!
  return { id: off, text: a.text, fit: b.text, level: a.level, sources: a.sources, warnings: a.warnings, ...rest }
}

const MINUS: TakeStep = { id: 'minus', text: 'Undo the negative lead (−) and tuck it out of the way. This one always comes first.', fit: 'Fit the negative lead (−) last.', fix: ['battery-lead-2'], where: 'On the post nearer the wing.', quiet: true, fov: 50, from: [1, 0.72, 0.2], look: [1.3, 0.84, -0.56, 1.45, 0.93, -0.3], level: 'sourced', sources: ['leads'] }
/** Before work near an airbag, its sensors or a belt tensioner. */
const MINUS_WAIT: TakeStep = { ...MINUS, text: 'Undo the negative lead (−) of the battery and tuck it out of the way. Then wait at least 3 minutes.', warnOff: ['Airbag parts sit near the next steps. Do not pull at or unplug anything yellow.'] }
const frontBumper: TakePart = {
  id: 'frontBumper', name: 'Front bumper', card: 'frontBumper', num: ['Bumper cover'], first: ['ready'], bring: ['Clip tool or small flat screwdriver', 'Phillips screwdriver, no. 2', '10 mm socket', '10 mm spanner'], near: ['radiator'], holds: ['frontBumper'],
  steps: [
    { id: 'bonnet', text: 'Open the bonnet and prop it up.', fit: 'Shut the bonnet and check that it has latched.', open: ['bonnet'], from: [1, 0.45, 0.45], look: [1.2, 0.5, -0.7, 1.9, 1, 0.7], level: 'sourced', sources: ['hood'], tipOff: 'The release is low down by the driver\'s door. It works with a flat battery.' },
    MINUS_WAIT,
    { id: 'top', text: 'Take out the 4 clips along the top edge of the bumper.', fit: 'Put the 4 clips back along the top edge.', fix: ['bumper-top-1-L', 'bumper-top-2-L', 'bumper-top-2-R', 'bumper-top-1-R'], where: 'Spread evenly between the headlights.', from: [0.75, 1, 0.1], level: 'derived', sources: ['bumperF', 'owner'] },
    ...SIDES.map(([s, side, who]): TakeStep => ({ id: 'arch-' + s, text: `In the ${side} wheel arch (${who} side), undo the screw where the bumper meets the wing.`, fit: `Fit the screw in the ${side} wheel arch, where the bumper meets the wing.`, fix: ['bumper-arch-' + s], quiet: true, tipOff: s === 'R' ? 'If you need more room, turn the front wheels to one side before you take the key out. The steering locks without the key.' : undefined, from: [-0.55, -0.35, s === 'R' ? 1 : -1], look: s === 'R' ? [1, 0.15, 0.6, 2, 1, 0.85] : [1, 0.15, -0.85, 2, 1, -0.6], level: 'derived', sources: ['bumperF'] })),
    { id: 'under', text: 'Reach in under the front edge. Undo 2 screws and take out 4 clips.', fit: 'Fit the 2 screws and 4 clips under the front edge.', fix: [...both(['tray-screw', 'tray-tab', 'tray-corner'], 'R'), ...both(['tray-screw', 'tray-tab', 'tray-corner'], 'L')], where: 'Screws: one on each side, half way to the wheel. Clips: one on each side near the middle, one at each corner in front of the wheel.', tip: 'One UK owner counted 6 clips. If the bumper still holds, look for 2 more along the front edge.', from: [0.8, -1, 0.15], level: 'derived', sources: ['bumperF', 'usBumper', 'owner'], warnings: ['Reach in with your arm only. Keep your head and body out from under the car.'] },
    { id: 'off', text: 'With one person at each end, pull the ends outwards off their hooks. Then draw the bumper forwards.', fit: 'With one person at each end, hang the bumper on its hooks at both sides, then press it home.', off: [{ of: 'frontBumper', not: ['headlamps'] }], out: [1, 0, 0], plugs: ['Front fog lights, left and right, if the car has them'], hands: 2, from: [0.8, 0.35, 1], look: [1.35, 0.2, -0.85, 2.2, 0.9, 0.85], level: 'sourced', sources: ['bumperF'], warnOff: ['If it has front fog lights, unplug both before you carry the bumper away.'] },
  ],
  keep: ['The 8 clips. Honda says to replace any that are damaged', 'The 4 screws, in two kinds: 2 from the wheel arches, 2 from underneath'],
  buy: ['The grille comes with it. Check that it is there.', 'Look at the hooks along both ends and the holes for the clips: they are what holds it.'],
  check: ['The bumper sits on its hooks at both sides.', 'Fog lights, if fitted, are plugged in and work.'],
  unknown: ['Whether the bumper of a car from before the 2004 facelift fits. Compare the part numbers.'],
}
const headlamp = SIDES.map(([s, side, who]): TakePart => {
  const m = s === 'R' ? 1 : -1, at = (a: [number, number, number, number, number, number]): [number, number, number, number, number, number] => (s === 'R' ? a : [a[0], a[1], -a[5], a[3], a[4], -a[2]])
  return {
    id: 'headlamp-' + s, name: `Headlight, ${side} (${who} side)`, card: 'headlamps', pair: 'Headlight', side, num: [`Headlamp, ${side}`], first: ['frontBumper'], bring: ['10 mm socket with an extension (size estimated)', 'Phillips screwdriver, no. 2'], holds: ['headlamps'],
    steps: [
      tryLights([1, 0.3, 0.6 * m], at([1.35, 0.5, 0.35, 1.95, 0.95, 0.8]), 'Fit the negative battery lead for the moment. Put the key in and try every light in it. Then take the key out and the lead off again, and wait 3 minutes.'),
      { id: 'plugs', text: 'Unplug the light from behind.', fit: 'Plug the light in: headlight, side light, indicator and height motor.', plugs: ['Headlight', 'Side light', 'Indicator', 'Height motor (estimated)'], from: [0.3, 1, -0.35 * m], fov: 75, look: at([1.4, 0.62, 0.45, 1.62, 0.86, 0.7]), level: 'sourced', sources: ['head', 'list'] },
      { id: 'top', text: 'Undo the 2 bolts on top of the light.', fit: 'Fit the 2 bolts on top of the light.', fix: ['lamp-bracket-' + s, 'lamp-rear-' + s], where: 'One on the arm in the middle, one at the rear top corner (position estimated).', quiet: true, from: [0.5, 1, 0.35 * m], level: 'derived', sources: ['head'] },
      { id: 'side', text: 'Undo the screw at the lower outer corner of the light.', fit: 'Fit the screw at the lower outer corner.', fix: ['lamp-side-' + s], quiet: true, warnings: ['Leave any yellow plug alone: it belongs to the airbags.'], from: [0.35, 0.1, m], look: at([1.5, 0.55, 0.6, 1.8, 0.75, 0.75]), level: 'estimated', sources: ['head'] },
      { id: 'under', text: 'Hold the light, and undo the bolt under its tip from below.', fit: 'Fit the bolt under the tip, from below through the thin strip.', fix: ['lamp-under-' + s], quiet: true, from: [0.9, -0.55, 0.15 * m], look: at([1.7, 0.55, 0.35, 1.88, 0.7, 0.6]), level: 'estimated', sources: ['head'] },
      { id: 'beam', text: 'Undo the bolt of the thin strip right under the light, and take the strip away.', fit: 'Fit the thin strip right under the light with its bolt.', tip: 'Do not mix it up with the crash bar, the big black beam lower down in the middle. The crash bar stays on.', fix: ['lamp-beam-' + s], where: 'At its inner end (position estimated).', quiet: true, off: [{ of: 'headlamps', side: s, names: ['lamp-beam'] }], out: [1, 0, 0], from: [0.55, 0.15, 1 * m], look: at([1.45, 0.52, 0.35, 1.9, 0.75, 0.75]), level: 'derived', sources: ['head'] },
      { id: 'off', text: 'Draw the light out forwards, above the crash bar.', fit: 'Set the light in place from the front.', off: [{ of: 'headlamps', side: s }], out: [1, 0, 0], from: [0.8, 0.4, 0.9 * m], look: at([1.35, 0.4, 0.2, 2.5, 1, 0.8]), level: 'estimated', sources: ['head'] },
    ],
    keep: ['3 bolts and 1 screw of the light', 'The thin strip under the light and its bolt'],
    buy: [`Left and right differ. This is the ${side} light, on the ${who} side. Left and right are the car's own.`, 'Look at the lugs for the 3 bolts and the screw, and at the plug sockets on the back.', 'It has to be a light for a right-hand-drive car: the beam of a left-hand-drive one points the wrong way.'],
    check: ['Every light in the light works.', 'Have the beam height and direction set. Honda says to adjust the headlights after this job.'],
    unknown: ['The size of the bolt heads, and any torque.'],
  }
})
const rearBumper: TakePart = {
  id: 'rearBumper', name: 'Rear bumper', card: 'rearBumper', num: ['Bumper cover'], first: ['ready'], bring: ['Phillips screwdriver, no. 2', 'Clip tool or small flat screwdriver', 'Allen keys, 4 and 5 mm (size estimated)'], holds: ['rearBumper'],
  flat: 'The tailgate handle works a cable, but its lock has an electric motor. If it stays locked, Honda\'s manual shows a key cylinder in the tailgate.',
  steps: [
    { id: 'gate', text: 'Open the tailgate.', fit: 'Shut the tailgate.', open: ['boot'], from: [-1, 0.45, 0.45], look: [-2, 0.4, -0.75, -1.4, 1.5, 0.75], level: 'sourced', sources: ['handle'] },
    { id: 'top', text: 'Undo the 2 bolts at the top corners of the bumper, beside the opening.', fit: 'Fit the 2 bolts at the top corners.', fix: ['rear-top-bolt-L', 'rear-top-bolt-R'], quiet: true, from: [-1, 0.7, 0.1], level: 'sourced', sources: ['bumperR'] },
    ...SIDES.map(([s, side, who]): TakeStep => ({ id: 'arch-' + s, text: `In the ${side} rear wheel arch (${who} side), undo 4 screws: 3 along the edge and 1 pointing up at the top.`, fit: `Fit the 4 screws in the ${side} rear wheel arch.`, fix: both(['rear-arch-screw-1', 'rear-arch-screw-2', 'rear-arch-screw-3', 'rear-side-screw'], s), where: 'Two low down behind the wheel, one higher up the edge, one at the top where the bumper ends.', quiet: true, look: s === 'R' ? [-1.95, 0.1, 0.6, -0.95, 1.15, 0.85] : [-1.95, 0.1, -0.85, -0.95, 1.15, -0.6], from: [-0.55, 0.05, s === 'R' ? 1 : -1], level: 'derived', sources: ['bumperR'], tip: 'With rear mudflaps there are 2 more screws on each side.' })),
    { id: 'under', text: 'Reach in under the back edge and take out 2 clips.', fit: 'Fit the 2 clips under the back edge.', fix: ['rear-under-1', 'rear-under-2'], where: 'One in the middle, one further to the left (position estimated).', from: [-0.9, -1, 0.1], level: 'estimated', sources: ['bumperR'], warnings: ['Reach in with your arm only. Keep your head and body out from under the car.'] },
    { id: 'off', text: 'With one person at each end, pull the ends outwards off their hooks. Then draw the bumper backwards.', fit: 'With one person at each end, hang the bumper on its hooks at both sides, then press it home.', off: [{ of: 'rearBumper', not: ['tailLamps'] }], out: [-1, 0, 0], hands: 2, from: [-0.8, 0.35, 1], look: [-2.2, 0.2, -0.85, -1.3, 0.9, 0.85], level: 'sourced', sources: ['bumperR'] },
  ],
  keep: ['The 2 clips. Honda says to replace any that are damaged', 'The 8 screws, in two kinds, and 2 bolts'],
  buy: ['Look at the hooks along both ends: they are what holds it.'],
  check: ['The bumper sits on its hooks at both sides.'],
  unknown: ['The exact place of the 2 clips underneath.'],
}
const tailLamp = SIDES.map(([s, side, who]): TakePart => {
  const m = s === 'R' ? 1 : -1, box = (a: [number, number, number, number, number, number]): [number, number, number, number, number, number] => (s === 'R' ? a : [a[0], a[1], -a[5], a[3], a[4], -a[2]]), inside: [number, number, number, number, number, number] = box([-1.72, 0.74, 0.5, -1.5, 1.12, 0.76])
  return {
    id: 'tailLamp-' + s, name: `Rear light, ${side} (${who} side)`, card: 'tailLamps', pair: 'Rear light', side, num: [`Lamp, ${side}`], first: ['rearBumper'], bring: ['8 and 10 mm sockets with an extension (sizes estimated)', 'Flat screwdriver, its tip wrapped in tape'], holds: ['tailLamps'],
    steps: [
      { id: 'lid', text: `Inside the boot, open the small lid in the ${side} side trim, behind the light.`, fit: 'Put the small lid back in the side trim.', tools: ['Flat screwdriver, its tip wrapped in tape'], from: [-0.75, 0.3, -1 * m], fov: 60, look: inside, level: 'sourced', sources: ['tail', 'handbook'] },
      tryLights([-1, 0.3, 0.6 * m], box([-1.9, 0.7, 0.45, -1.5, 1.15, 0.78])),
      { id: 'plugs', text: 'Through the lid, unplug everything on the back of the light.', fit: 'Plug everything back in on the light.', plugs: ['All the plugs on the back of the light'], from: [-0.75, 0.3, -1 * m], fov: 60, look: inside, level: 'sourced', sources: ['tail'] },
      { id: 'nuts', text: 'Undo the 3 nuts behind the light, from inside the boot.', fit: 'Fit the 3 nuts from inside the boot.', fix: both(['tail-nut-1', 'tail-nut-2', 'tail-nut-3'], s), where: 'One high up, two close together lower down (position estimated).', quiet: true, from: [-0.75, 0.3, -1 * m], fov: 60, look: inside, level: 'estimated', sources: ['tail'] },
      { id: 'below', text: 'From outside, undo 2 nuts and 1 screw at the small bracket below the light.', fit: 'Fit the bracket below the light with 2 nuts and 1 screw.', fix: both(['tail-foot-1', 'tail-foot-2', 'tail-screw'], s), where: 'Side by side, just below the light (position estimated).', quiet: true, from: [-1, -0.25, 0.4 * m], look: box([-1.78, 0.62, 0.5, -1.6, 0.85, 0.76]), level: 'sourced', sources: ['tail'] },
      { id: 'off', text: 'Draw the light out backwards.', fit: 'Look at the seal on the back of the light: renew it if it is bent or stays squashed. Then set the light in place.', off: [{ of: 'tailLamps', side: s }], out: [-1, 0, 0], from: [-0.9, 0.3, m], look: box([-2, 0.7, 0.4, -1.5, 1.15, 0.8]), level: 'derived', sources: ['tail'] },
    ],
    keep: ['5 nuts, 1 screw and the small bracket below the light', 'The seal, if it is still springy'],
    buy: [`Left and right differ. This is the ${side} light, on the ${who} side. Left and right are the car's own.`, 'Look at the studs on the back and at the seal.'],
    check: ['Every light in the light works.', 'Run water over the light and look in the boot for leaks. Honda asks for this.'],
    unknown: ['Which side has the rear fog light. Look at the old one.'],
  }
})
const battery: TakePart = {
  id: 'battery', name: 'Battery', card: 'battery', num: ['Battery'], first: ['ready'], bring: ['10 mm spanner', '10 mm socket'], holds: ['battery'],
  steps: [
    { ...frontBumper.steps[0], from: [0.9, 0.7, -0.5], look: [1.2, 0.6, -0.7, 1.6, 1, -0.2] },
    MINUS,
    { id: 'plus', text: 'Undo the positive lead (+), under the red cover.', fit: 'Fit the positive lead (+) and shut its red cover.', fix: ['battery-lead-1'], where: 'On the post nearer the engine.', quiet: true, fov: 50, from: [1, 0.72, 0.2], look: [1.3, 0.84, -0.56, 1.45, 0.93, -0.3], level: 'sourced', sources: ['leads'], warnings: ['Do not let the spanner touch the positive post and bare metal at the same time.'] },
    { id: 'clamp', text: 'Undo the 2 nuts of the clamp and lift the clamp off.', fit: 'Lay the clamp across the battery and fit its 2 nuts.', fix: ['battery-clamp-front', 'battery-clamp-rear'], where: 'One in front of the battery, one behind it.', off: [{ of: 'batteryTray', nth: [0, 1] }], quiet: true, out: [0, 1, 0], fov: 50, from: [1, 0.6, 0.35], look: [1.25, 0.75, -0.58, 1.5, 1.2, -0.3], level: 'derived', sources: ['list'] },
    { id: 'off', text: 'Lift the battery straight up. Keep it level.', fit: 'Lower the battery into its tray, with the positive post nearer the engine.', off: [{ of: 'battery', in: [[1.24, 0.6, -0.58, 1.54, 0.95, -0.3]] }], out: [0, 1, 0], from: [0.8, 0.8, 0.5], look: [1.2, 0.6, -0.65, 1.6, 1.15, -0.2], level: 'estimated', sources: ['practice'], warnings: ['It is heavy and holds acid. Do not tip it.'] },
  ],
  keep: ['The clamp with its 2 long bolts and nuts'],
  buy: ['Match the size and which side the positive post is on.', 'A scrapped car\'s battery may be worn out. Have it tested.'],
  check: ['Both leads are tight on their posts.'],
  unknown: ['Whether the radio of this car asks for a code after the battery was off.'],
}
const gloveInner: TakePart = {
  id: 'gloveInner', name: 'Inner glovebox', card: 'gloveInner', num: ['Inner box'], first: ['lead'], holds: ['gloveInner'],
  steps: [
    job('lid-open', 'lid-shut', { fit: 'Shut the lid and check that it stays shut.', open: ['FL'], glove: 1, from: [-1, 0.25, 0.35], fov: 75, look: [0.5, 0.72, -0.55, 0.65, 0.98, -0.12] }),
    job('inner-out', 'inner-in', { glove: 2, fix: [1, 2, 3, 4, 5, 6].map(n => `glove-clip-${n}`), where: 'Three along the top edge, three below.', quiet: true, tools: ['Flat screwdriver, its tip wrapped in tape, only if it sticks'], from: [-1, 0.25, 0.35], fov: 75, look: [0.5, 0.72, -0.55, 0.65, 0.98, -0.12], out: [-1, 0, 0] }),
  ],
  keep: [], buy: ['Look at the 6 clips and at the rib on the back.'], check: ['The lid shuts and stays shut.'],
  unknown: [],
}
const pollenFilter: TakePart = {
  id: 'pollenFilter', name: 'Pollen filter', card: 'hvFilter', num: ['Pollen filter'], first: ['gloveInner'], holds: ['hvFilterTray', 'hvFilter'],
  steps: [
    job('tray-out', 'tray-in', { glove: 3, from: [-1, 0.22, 0.35], fov: 75, look: [0.5, 0.74, -0.5, 0.7, 0.98, -0.12], out: [-1, 0, 0] }),
    job('old-out', 'new-in', { glove: 4, from: [-1, 0.28, 0.35], fov: 75, look: [0.45, 0.74, -0.5, 0.7, 1, -0.12], out: [0, 1, 0] }),
  ],
  keep: ['The filter tray'], buy: ['Buy a new filter. There is no point in fetching a used one, but the tray may be worth having.'], check: ['Air comes out of the vents with the fan on.'],
  unknown: POLLEN_FILTER.unknown ?? [],
}
const WIPERS: [number, number, number, number, number, number] = [1.05, 0.93, -0.62, 1.33, 1.08, 0.66]
/** From the front, as on the card of the wiper motor: the open bonnet leaves the whole place free, and from the side its hinge hides a nut. */
const FRONT: V3 = [0.85, 0.5, -0.05]
const cowlCover: TakePart = {
  id: 'cowlCover', name: 'Scuttle cover, below the windscreen', card: 'cowlCover', num: ['Cover,'], first: ['ready'], holds: ['cowlCover'],
  steps: [
    { ...frontBumper.steps[0], look: [0.95, 0.75, -0.7, 1.5, 1.3, 0.7], from: [1, 0.55, 0.25] },
    { ...MINUS, text: 'Undo the negative lead (−) of the battery and tuck it out of the way.', fit: 'Fit the negative lead (−) of the battery.', sources: ['leads', 'practice'], tipOff: 'This is our advice, so that the wipers cannot move. Honda does not ask for it.' },
    { id: 'arms', text: 'Mark where each blade lies on the glass. Then undo the nut under the cap of each wiper arm, and rock both arms loose.', fit: 'Fit both arms to your marks on the glass and tighten their nuts.', fix: ['wiper-nut-driver', 'wiper-nut-passenger'], where: 'At the foot of each arm.', quiet: true, off: [{ of: 'wipers', not: ['cowlCover', 'wiperMotor'] }], out: [0, 1, 0], tools: ['Masking tape'], from: FRONT, look: WIPERS, level: 'sourced', sources: ['wiper'], warnings: ['The wipers can start by themselves with the key on, above all if their stalk was left on. Switch the stalk off, take the key out and keep it in your pocket.', 'Do not lever against the glass.'], tipOff: 'If the wipers stopped half way, that is not their parked place.' },
    { id: 'park', only: 'on', text: '', fit: 'Fit the negative battery lead for the moment. Switch the wipers on, then off, so that they park. Then take the key out and the lead off again.', from: FRONT, look: WIPERS, level: 'sourced', sources: ['wiper', 'practice'], warnings: ['Keep your hands away from the wiper posts while they turn.'] },
    { id: 'seal', text: 'Pull the rubber seal off along the rear edge of the bonnet opening.', fit: 'Put new sealant in the groove of the rubber seal from end to end, then press the seal in.', off: [{ of: 'bonnetSeal', label: 'rubber seal' }], out: [1, 1, 0], from: FRONT, look: WIPERS, level: 'sourced', sources: ['cowl'] },
    { id: 'front', text: 'Take out the 3 clips along the front edge of the cover.', fit: 'Fit the 3 clips along the front edge.', fix: ['cowl-front-1', 'cowl-front-2', 'cowl-front-3'], where: 'One on each side of the middle, one at the driver\'s end (position estimated).', quiet: true, from: FRONT, look: WIPERS, level: 'sourced', sources: ['cowl', 'usCowl'] },
    { id: 'off', text: 'Pull the cover up, the passenger\'s half first, until its clips let go. Pull the washer hose off before you lift it away.', fit: 'Join the washer hose, then press the cover down on its clips, the driver\'s half first.', fix: ['cowl-rear-1', 'cowl-rear-2', 'cowl-rear-3', 'cowl-rear-4', 'cowl-rear-5', 'cowl-end-1', 'cowl-end-2'], where: 'Along the rear edge, and one at each end.', quiet: true, plugs: ['Washer hose'], off: [{ of: 'cowlCover', not: ['wiperMotor'] }], out: [1, 0.6, 0], from: FRONT, look: WIPERS, level: 'sourced', sources: ['cowl'] },
  ],
  keep: ['The 2 nuts and caps of the wiper arms', 'The clips. Honda says to replace any that are damaged'], buy: ['It is in two halves, and the one of a left-hand-drive car is different. Take both halves.'], check: ['The blades park where they did, and do not touch each other on wet glass.', 'The washers work.'],
  unknown: ['The head size of the wiper arm nuts.'], flat: 'The wipers cannot be parked, so mark where the blades lie.',
}
const wiperMotor: TakePart = {
  id: 'wiperMotor', name: 'Front wiper motor', card: 'wiperMotor', num: ['Motor', 'Link frame'], first: ['cowlCover'], holds: ['wiperMotor'], leave: { 'wiper-nut-driver': 'undone with the cover', 'wiper-nut-passenger': 'undone with the cover' },
  steps: [
    { id: 'plug', text: 'Unplug the wiper motor.', fit: 'Plug the wiper motor in.', plugs: ['Wiper motor, one plug'], from: FRONT, look: [1.1, 0.9, 0.2, 1.3, 1.02, 0.62], level: 'sourced', sources: ['wiper'] },
    { id: 'bolts', text: 'Undo the 3 bolts that hold the wiper frame.', fit: 'Fit the 3 bolts of the wiper frame.', fix: ['wiper-frame-1', 'wiper-frame-2'], where: 'One at the driver\'s end, one near the middle of the car.', quiet: true, more: [{ n: 1, kind: 'bolt', what: 'bolt beside the motor, put in from the front' }], from: FRONT, look: WIPERS, level: 'sourced', sources: ['wiper'] },
    { id: 'off', text: 'Lift out the frame with its rods and the motor, all in one piece.', fit: 'Set the frame in place with its rods and the motor.', off: [{ of: 'wiperMotor' }], out: [0.5, 1, 0], from: FRONT, look: [1.05, 0.9, -0.1, 1.45, 1.4, 0.68], level: 'estimated', sources: ['wiper'] },
    { id: 'apart', text: 'To change only the motor: mark how its crank sits on the frame. Undo the nut of the crank, then the 2 screws of the motor.', fit: 'If you took the motor off its frame, fit it with 2 screws, and the crank to your mark with its nut.', fix: ['wiper-motor-1', 'wiper-motor-2'], quiet: true, more: [{ n: 1, kind: 'nut', what: 'nut of the crank' }], from: FRONT, look: WIPERS, level: 'sourced', sources: ['wiper'], tipOff: 'Do this on a bench. It is not needed if you take the whole frame.' },
  ],
  keep: ['3 bolts of the frame'], buy: ['It has to come from a right-hand-drive car: the frame is different for left-hand drive.', 'Take the whole frame with its rods if you can.'], check: ['Both speeds work, and the wipers park.'], unknown: ['The exact place of the third bolt.'],
}
const coils: TakePart = {
  id: 'coils', name: 'Ignition coils', card: 'coils', first: ['ready'], holds: ['coils'], num: ['Ignition coil'],
  steps: [
    { ...frontBumper.steps[0], look: [1.1, 0.5, -0.4, 1.7, 1, 0.5], from: [1, 0.6, 0.3] },
    { id: 'cover', warnOff: ['Leave the fuel rail and injectors beside the coils alone: petrol stays under pressure after the engine is off.'], text: 'For the front four: undo the 2 fixings of the engine cover and lift the cover off.', fit: 'Fit the engine cover with its 2 fixings.', fix: ['engine-cover-1', 'engine-cover-2'], where: 'One at each end of the cover.', quiet: true, off: [{ of: 'intake', nth: [3, 4, 5, 6] }], out: [0, 1, 0], from: [1, 0.8, 0.2], look: [1.25, 0.65, -0.15, 1.6, 0.95, 0.35], level: 'sourced', sources: ['coil'], tipOff: 'Let the engine cool first.' },
    { id: 'front', text: 'Number the 4 front coils with tape. Unplug each one, undo its bolt and pull it straight up.', fit: 'Push each front coil down on its plug, fit its bolt and plug it in.', fix: [1, 2, 3, 4].map(i => `coil-front-${i}`), where: 'One beside each coil.', quiet: true, tipOff: 'Press the catch and pull the plug, not the wires. Cover the open holes so that nothing falls in.', plugs: ['One plug on each coil'], off: [{ of: 'coils', in: [[1.36, 0.5, -0.1, 1.56, 0.85, 0.32]], skip: ['wiring'], label: 'front 4 coils' }], out: [0.25, 1, 0], tools: ['Masking tape and a pen'], from: [1, 0.8, 0.2], look: [1.25, 0.6, -0.1, 1.55, 1, 0.33], level: 'sourced', sources: ['coil'] },
    { id: 'rear', text: 'For the rear four: free the wiring holder from its brackets. Then take each coil out in the same way.', fit: 'Push each rear coil down on its plug, fit its bolt and plug it in. Then clip the wiring holder to its brackets.', fix: [1, 2, 3, 4].map(i => `coil-rear-${i}`), where: 'One beside each coil.', quiet: true, plugs: ['One plug on each coil'], off: [{ of: 'coils', in: [[1.2, 0.5, -0.1, 1.38, 0.85, 0.32]], skip: ['wiring'] }], out: [-0.25, 1, 0], from: [0.75, 1, 0.2], look: [1.2, 0.65, -0.1, 1.45, 1.05, 0.33], level: 'sourced', sources: ['coil'] },
  ],
  keep: ['8 bolts of the coils and 2 fixings of the engine cover'], buy: ['There are two kinds. Which row has which is not settled, so compare each with your old coil in the same place.', 'Look for cracks, and for plugs whose catch still holds.'], check: ['The engine runs evenly and its warning light is out.'], unknown: ['Which of the two kinds belongs in which row.'],
}
const doorTrim = SIDES.map(([s, side, who]): TakePart => {
  const m = s === 'R' ? 1 : -1, ride = s === 'R' ? 'FR' as const : 'FL' as const, box = (a: [number, number, number, number, number, number]): [number, number, number, number, number, number] => (s === 'R' ? a : [a[0], a[1], -a[5], a[3], a[4], -a[2]])
  const from: V3 = [-0.25, 0.2, -m], all = box([-0.16, 0.34, 0.63, 0.78, 1.02, 0.76]), grip = box([-0.05, 0.6, 0.62, 0.55, 0.95, 0.72])
  return {
    id: 'doorTrim-' + s, name: `Front door trim, ${side} (${who} side)`, card: 'doorTrim', pair: 'Front door trim', side, num: [`Front trim, ${side}`], first: ['lead'], holds: ['doorTrim'], leave: Object.fromEntries(FIXINGS.filter(f => f.id.startsWith('door-rear-') && f.id.endsWith('-' + s)).map(f => [f.id, 'the rear door'])),
    steps: [
      { id: 'handle', text: 'Open the door. Undo the screw in the inner handle, pull the handle forwards and half out, and unhook its rod.', fit: 'Hook the rod to the inner handle, push the handle in and fit its screw.', open: [ride], ride, fix: ['door-front-handle-' + s], quiet: true, plugs: ['Rod of the inner handle'], from, look: grip, fov: 45, level: 'sourced', sources: ['door'] },
      { id: 'cover', text: 'Prise the cover off the grip. Start at its lower front edge and work backwards.', fit: 'Press the cover back onto the grip.', ride, tools: ['Flat screwdriver, its tip wrapped in tape'], plugs: ['Window switch. The driver\'s side can have two plugs'], from, look: grip, fov: 45, level: 'sourced', sources: ['door'] },
      { id: 'grip', text: 'Undo the 3 screws that were under the cover.', fit: 'Fit the 3 screws of the grip.', ride, fix: both(['door-front-grip-1', 'door-front-grip-3', 'door-front-grip-2'], s), where: 'Two near the window switch, one in the pull handle further back (position estimated).', quiet: true, from, look: grip, fov: 45, level: 'derived', sources: ['door', 'usDoor'] },
      { id: 'clips', text: 'Free the 7 clips round the edge with a trim tool, close to each clip.', fit: 'Press in the 7 clips round the edge.', ride, fix: both([1, 2, 3, 4, 5, 6, 7].map(i => `door-front-clip-${i}`), s), where: 'Down the rear edge, along the bottom and up the front edge.', quiet: true, from, look: all, fov: 45, level: 'derived', sources: ['door'] },
      { id: 'off', text: 'Lift the trim straight up off the window seal, then away from the door. Free the lock knob on the way.', fit: 'Hang the trim over the window seal from above, with the lock knob through its hole.', ride, off: [{ of: 'doorTrim', panel: ride }], out: [0, 0.45, -m], from, look: box([-0.16, 0.34, 0.5, 0.78, 1.3, 0.76]), fov: 45, level: 'sourced', sources: ['door'], tip: 'Bend it as little as you can: it creases and cracks.' },
    ],
    keep: ['4 screws and 7 clips. Honda says to replace any clips that are damaged'], buy: [`Left and right differ. This is the ${side} one, on the ${who} side.`, 'Look at the clips along the edge and at the colour.'],
    check: ['The handle opens the door, and the lock knob moves.', 'The window switches work.', 'The plastic sheet behind it is stuck down all round, or water gets in.'], unknown: [],
  }
})
const mirror = SIDES.map(([s, side, who]): TakePart => {
  const m = s === 'R' ? 1 : -1, ride = s === 'R' ? 'FR' as const : 'FL' as const, box = (a: [number, number, number, number, number, number]): [number, number, number, number, number, number] => (s === 'R' ? a : [a[0], a[1], -a[5], a[3], a[4], -a[2]])
  const inside: V3 = [-0.3, 0.2, -m], spot = box([0.45, 0.8, 0.62, 0.75, 1.1, 0.8])
  return {
    id: 'mirror-' + s, name: `Door mirror, ${side} (${who} side)`, card: 'mirrors', pair: 'Door mirror', side, first: ['glassUp', 'doorTrim-' + s], holds: ['mirrors'],
    steps: [
      { id: 'sheet', text: 'Peel the front part of the plastic sheet off the door.', fit: 'Press the plastic sheet back down all round.', ride, from: inside, look: spot, fov: 45, level: 'estimated', sources: ['mirror'], tip: 'Its glue is sticky. Keep it off the glass and the seats.' },
      { id: 'plug', text: 'Unplug the mirror lead inside the door. Tie a string to it before you pull it out.', fit: 'Draw the lead in with the string, well away from the window glass, and plug it in.', ride, plugs: ['Mirror lead'], tools: ['String'], from: inside, look: spot, fov: 45, level: 'estimated', sources: ['mirror'] },
      { id: 'nuts', text: 'Hold the mirror from outside. Undo its 3 nuts from inside the door.', fit: 'Hold the mirror in place and fit its 3 nuts.', ride, fix: both(['mirror-nut-1', 'mirror-nut-2', 'mirror-nut-3'], s), quiet: true, tools: ['10 mm socket', 'Magnet on a stick, for nuts that drop into the door'], from: inside, look: spot, fov: 45, level: 'estimated', sources: ['usMirror', 'mirror', 'mirrorList'], tip: 'The front nut is behind a round black plug. The other two are reached through holes in the door.' },
      { id: 'off', text: 'Still holding the mirror, free the clip that keeps it on the door. Then lift it away with its lead.', fit: 'Pass the lead through the door and press the mirror on until its clip holds.', ride, off: [{ of: 'mirrors', panel: ride, whole: 'mirror' }], out: [0, 0, m], from: [0.6, 0.35, m], look: box([0.4, 0.75, 0.62, 0.8, 1.15, 1.15]), fov: 45, level: 'estimated', sources: ['usMirror', 'mirror'] },
    ],
    keep: ['The 3 nuts and the round plug'], buy: [`Left and right differ. This is the ${side} mirror, on the ${who} side.`, 'Compare the plug and count its wires: some mirrors are heated or fold by motor.', 'Check that the glass is whole.'],
    check: ['The mirror glass moves up, down and to both sides.', 'The window goes all the way up and down without touching the lead.'], unknown: ['Whether mirrors from before the 2004 facelift fit.'],
  }
})
/** Before the battery lead comes off: without it the windows stay where they are. */
const glassUp: TakePart = {
  id: 'glassUp', name: 'Windows closed', nameOn: 'Windows', why: 'they do not move once the battery lead is off', card: 'battery', helper: true, first: [], holds: [], keep: [], buy: [], check: [], unknown: [],
  steps: [{ id: 'up', text: 'Close both front windows fully.', fit: 'Try both front windows.', from: [0.4, 0.35, 0.95], look: [-0.4, 0.8, -0.8, 0.9, 1.4, 0.8], level: 'sourced', sources: ['usMirror'], tipOff: 'With a flat battery, leave them where they are.' }],
}
/** Before every job. */
const ready: TakePart = {
  id: 'ready', name: 'Before you start', nameOn: 'At the end', card: 'battery', helper: true, first: [], holds: [], keep: [], buy: [], check: [], unknown: [],
  steps: [{ id: 'key', text: 'Turn the ignition and all lights off, and take the key out.', fit: 'Put the key back in and try what you have fitted.', from: [0.8, 0.4, 0.95], look: [-1.5, 0.1, -0.8, 1.9, 1.4, 0.8], level: 'derived', sources: ['practice'] }],
}
/** Before work near an airbag. */
const lead: TakePart = {
  id: 'lead', name: 'Negative battery lead', why: 'airbag parts are near', card: 'battery', helper: true, first: ['ready'], holds: [], keep: [], buy: [], check: [], unknown: battery.unknown,
  steps: [battery.steps[0], MINUS_WAIT],
}
export const TAKE: TakePart[] = [...headlamp, frontBumper, ...tailLamp, rearBumper, battery, gloveInner, pollenFilter, ...doorTrim, ...mirror, cowlCover, wiperMotor, coils]
/** Written, but not shown yet: on their way out they still touch something. Move each to TAKE, and its card to list.ts, once the check in scene/takeoff finds nothing. */
export const LATER: TakePart[] = []
/** Work that comes first, and is not in the list of parts */
export const HELPERS: TakePart[] = [glassUp, ready, lead]

/** Work this mode gives no steps for, and why. `cards`: finder entries whose card and search result say so. */
export const NOT_HERE: { id: string; name: string; cards: string[]; why: string; means: string }[] = [
  { id: 'airbags', name: 'Airbags, steering wheel and dash', cards: ['airbag', 'steering', 'sideAirbag', 'srsUnit', 'dash'], why: 'An airbag can fire while you work on it, and do serious harm.', means: 'The driver\'s airbag is in the steering wheel and the passenger\'s is in the dash, so there are no steps for those either. Leave them to a garage.' },
  { id: 'belts', name: 'Seat belts and front seats', cards: ['pretensioner', 'beltAdjuster', 'seats'], why: 'The front belts have a small explosive charge that pulls them tight.', means: 'The front seats have side airbags, so there are no steps for them. Never fit a used belt from a car that has crashed.' },
  { id: 'aircon', name: 'Air conditioning pipes, compressor and condenser', cards: ['compressor', 'condenser', 'hvEvaporator', 'hvAcPipes', 'hvValve'], why: 'The circuit is under pressure even with the engine off. The gas can freeze skin and must not be let out.', means: 'A garage has to empty it first. A yard may have done this: ask.' },
  { id: 'fuel', name: 'Fuel tank, pump, pipes and injectors', cards: ['tank', 'injectors', 'canister'], why: 'Petrol and its vapour catch fire easily.', means: 'Many yards drain the tank, but some fuel stays in the pipes.' },
  { id: 'brakes', name: 'Brake pipes, calipers, servo and ABS unit', cards: ['brakePipes', 'brakeF', 'brakeR', 'servo', 'absUnit'], why: 'A mistake here means no brakes, and you may not notice until you need them.', means: 'Leave these to a garage.' },
  { id: 'springs', name: 'Springs, struts and dampers', cards: ['strut', 'rearSpring', 'lowerArm'], why: 'A spring under load can throw parts with great force.', means: 'Leave these to a garage.' },
]
/** Said once, before any job in a yard. */
export const YARD = ['Ask the staff before you start, and how the car is standing.', 'Never go under a car held by a jack. Only go under if the staff say its stands are safe for that.', 'Wear gloves and safety glasses. Broken glass and cut metal are common.']
