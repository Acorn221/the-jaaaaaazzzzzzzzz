import { set, type Fixing } from './kit'

/** Under the bonnet, except the engine: battery, air cleaner, radiator, bonnet, wings. Rules in kit.ts and ../fixings.ts. */
export const BAY: Fixing[] = [
  ...set('bolt', 'Radiator filler neck, bolt', 'radiator', { level: 'estimated', note: 'Photo. Position estimated.' }, [
    ['filler-tab', [1.72, 0.7223, -0.3], [0, 1, 0]]]),
  ...set('bolt', 'Bonnet catch, bolt', 'bonnetCatch', { torque: '9.8 N·m (6 x 1.0 mm)', how: 'Mark where the catch sits before you loosen it. It sets how the bonnet lines up.', level: 'derived', note: 'Honda workshop manual (2002 to 2005) and a photo.' }, [
    ['bonnet-lock-1', [1.747, 0.711, -0.027], [1, 0, 0]], ['bonnet-lock-2', [1.747, 0.711, 0.027], [1, 0, 0]], ['bonnet-lock-3', [1.747, 0.683, 0.025], [1, 0, 0]]]),
  ...set('bolt', 'Front wing, bolt on the top edge', 'body', { level: 'estimated', note: 'Photo. Spacing estimated.' }, [
    ['wing-bolt-1-R', [1.13, 0.957, 0.647], [0, 1, 0]], ['wing-bolt-1-L', [1.13, 0.957, -0.647], [0, 1, 0]], ['wing-bolt-2-R', [1.255, 0.916, 0.651], [0, 1, 0]], ['wing-bolt-2-L', [1.255, 0.916, -0.651], [0, 1, 0]], ['wing-bolt-3-R', [1.375, 0.877, 0.627], [0, 1, 0]], ['wing-bolt-3-L', [1.375, 0.877, -0.627], [0, 1, 0]]]),
  ...set('clip', 'Air cleaner lid, spring clip', 'airbox', { how: 'Unhook both clips, then lift the lid to reach the filter.', level: 'derived', note: 'Filter maker\'s fitting sheet for the 1.4.' }, [
    ['air-lid-1', [1.7077, 0.69, -0.198], [1, 0, 0]], ['air-lid-2', [1.7077, 0.69, -0.274], [1, 0, 0]]]),
  ...set('nut', 'Battery clamp, nut', 'batteryTray', { tool: '10 mm socket', how: 'Take the negative lead off first, then the positive one.', level: 'derived', note: 'Honda\'s UK parts list and a photo.' }, [
    ['battery-clamp-front', [1.454, 0.8737, -0.44], [0, 1, 0]], ['battery-clamp-rear', [1.307, 0.8898, -0.44], [0, 1, 0]]]),
  ...set('nut', 'Battery lead, nut on the terminal clamp', 'battery', { also: ['batteryTerminals'], tool: '10 mm spanner', how: 'Undo the negative lead first and fit it last.', level: 'derived', note: 'Honda\'s UK parts list. Which end has the nut is estimated.' }, [
    ['battery-lead-1', [1.367, 0.887, -0.357], [0, 0, 1]], ['battery-lead-2', [1.367, 0.887, -0.497], [0, 0, 1]]]),
  ...set('bolt', 'Washer bottle, bolt', 'washerBottle', { torque: '9.8 N·m', how: 'Take the right arch liner out first, then unplug both pumps and pull off their hoses.', level: 'derived', note: 'Honda workshop manual (2002 to 2005).' }, [
    ['washer-bolt-1', [1.601, 0.471, 0.5125], [0, 0, 1]], ['washer-bolt-2', [1.779, 0.484, 0.5165], [1, 0, 0]]]),
  ...set('bolt', 'Horn, bolt to the body', 'horn', { how: 'Take the front bumper off first: its card lists all its clips and screws, the ones underneath too.', level: 'estimated', note: 'Honda parts drawing. Position estimated.' }, [
    ['horn-bolt', [1.631, 0.398, 0.459], [0, -1, 0]]]),
  ...set('clip', 'Front seal of the bonnet, clip', 'body', { how: 'Open the bonnet. Lever the clip out with a clip remover and put a cloth under it to save the paint.', level: 'derived', note: 'Honda workshop manual (2002 to 2005).' }, [
    ['bonnet-seal-1', [1.7797, 0.7182, -0], [-0.677, -0.736, -0]]]),
  ...set('clip', 'Front seal of the bonnet, clip', 'body', { how: 'Open the bonnet. Lever the clip out with a clip remover and put a cloth under it to save the paint.', level: 'derived', note: 'Honda workshop manual (2002 to 2005).' }, [
    ['bonnet-seal-2-R', [1.7745, 0.7196, 0.1085], [-0.677, -0.735, -0.046]], ['bonnet-seal-2-L', [1.7745, 0.7196, -0.1085], [-0.677, -0.735, 0.046]], ['bonnet-seal-3-R', [1.7591, 0.7236, 0.2171], [-0.669, -0.737, -0.091]], ['bonnet-seal-3-L', [1.7591, 0.7236, -0.2171], [-0.669, -0.737, 0.091]], ['bonnet-seal-4-R', [1.7303, 0.7307, 0.3354], [-0.655, -0.742, -0.143]], ['bonnet-seal-4-L', [1.7303, 0.7307, -0.3354], [-0.655, -0.742, 0.143]], ['bonnet-seal-5-R', [1.7111, 0.7349, 0.3945], [-0.64, -0.749, -0.17]], ['bonnet-seal-5-L', [1.7111, 0.7349, -0.3945], [-0.64, -0.749, 0.17]]]),
  ...set('clip', 'Sound pad under the bonnet, clip', 'body', { how: 'Open the bonnet. Lever the clip out with a clip remover and put a cloth under it to save the paint. Two hooks at the rear edge hold the pad as well.', level: 'derived', note: 'Honda workshop manual (2002 to 2005). Your car may not have this pad.' }, [
    ['bonnet-pad-1', [1.4033, 0.9432, -0], [-0.315, -0.949, -0]]]),
  ...set('clip', 'Sound pad under the bonnet, clip', 'body', { how: 'Open the bonnet. Lever the clip out with a clip remover and put a cloth under it to save the paint. Two hooks at the rear edge hold the pad as well.', level: 'derived', note: 'Honda workshop manual (2002 to 2005). Your car may not have this pad.' }, [
    ['bonnet-pad-2-R', [1.3767, 0.9033, 0.524], [-0.371, -0.909, -0.191]], ['bonnet-pad-2-L', [1.3767, 0.9033, -0.524], [-0.371, -0.909, 0.191]], ['bonnet-pad-3-R', [1.4894, 0.8511, 0.5231], [-0.461, -0.861, -0.218]], ['bonnet-pad-3-L', [1.4894, 0.8511, -0.5231], [-0.461, -0.861, 0.218]], ['bonnet-pad-4-R', [1.5231, 0.8763, 0.2964], [-0.438, -0.892, -0.113]], ['bonnet-pad-4-L', [1.5231, 0.8763, -0.2964], [-0.438, -0.892, 0.113]]]),
  ...set('bolt', 'Radiator fan frame, bolt at the top (number in doubt)', 'radiator', { how: 'The fans can start on their own. Take the negative battery lead off first. Keep each bolt with its own hole: an owner of an American car put a longer one in here and it pierced the radiator.', level: 'estimated', note: 'An owner of an American car found 2 at the top of each fan. The UK parts list has only 3 bolts and 3 small screws for the radiator and both fans together, and gives no places. No torque found.' }, [
    ['fan-1', [1.7, 0.614, -0.292], [-1, 0, 0]], ['fan-2', [1.7, 0.614, -0.036], [-1, 0, 0]], ['fan-3', [1.7, 0.614, 0.028], [-1, 0, 0]], ['fan-4', [1.7, 0.614, 0.284], [-1, 0, 0]]]),
  ...set('bolt', 'Radiator fan frame, foot (doubtful)', 'radiator', { how: 'The fans can start on their own. Take the negative battery lead off first. There may be nothing to undo here.', level: 'estimated', note: 'An owner of an American car writes that the foot only stands on a peg, so this bolt may not be there.' }, [
    ['fan-5', [1.7, 0.282, -0.292], [-1, 0, 0]], ['fan-6', [1.7, 0.282, -0.036], [-1, 0, 0]], ['fan-7', [1.7, 0.282, 0.028], [-1, 0, 0]], ['fan-8', [1.7, 0.282, 0.284], [-1, 0, 0]]]),
  ...set('bolt', 'Coolant reserve tank, bolt', 'radiator', { also: ['coolantTank'], level: 'estimated', note: 'No torque found.' }, [
    ['reserve-bolt', [1.628, 0.486, -0.4085], [0, 0, 1]]]),
  ...set('bolt', 'Bonnet hinge, bolt on the body', 'bonnet', { torque: '9.8 N·m (6 x 1.0 mm)', how: 'Honda takes the scuttle covers off first. Leave these in if you only want the bonnet off.', level: 'estimated', note: 'Honda workshop manual (2002 to 2005): 2 on each hinge, and the torque.' }, [
    ['hinge-bonnet-1-R', [0.9846, 0.9134, 0.6426], [0, 0, -1]], ['hinge-bonnet-1-L', [0.9846, 0.9134, -0.6426], [0, 0, 1]], ['hinge-bonnet-2-R', [0.9354, 0.8866, 0.6426], [0, 0, -1]], ['hinge-bonnet-2-L', [0.9354, 0.8866, -0.6426], [0, 0, 1]]]),
  ...set('bolt', 'Bonnet hinge, bolt on the bonnet', 'bonnet', { torque: '9.8 N·m (6 x 1.0 mm)', how: 'Two people: one at each side holds the bonnet while the bolts come out. Pull the washer tube apart first, and mark where the hinges sit. Afterwards check that the catch holds before you drive.', level: 'estimated', note: 'Honda workshop manual (2002 to 2005): 2 on each hinge, and the torque.' }, [
    ['bonnet-hinge-1-R', [1.225, 0.9454, 0.62], [-0.29, -0.94, -0.18]], ['bonnet-hinge-1-L', [1.225, 0.9454, -0.62], [-0.29, -0.94, 0.18]], ['bonnet-hinge-2-R', [1.185, 0.9578, 0.62], [-0.29, -0.94, -0.18]], ['bonnet-hinge-2-L', [1.185, 0.9578, -0.62], [-0.29, -0.94, 0.18]]]),
  ...set('bolt', 'Charcoal canister bracket, bolt', 'canister', { how: 'The canister itself comes off without it: three hoses off, then lift it out upwards.', level: 'estimated', note: 'Position estimated.' }, [
    ['canister-bracket', [1.1393, 0.673, -0.21], [1, 0, 0]]]),
  ...set('nut', 'Brake master cylinder, nut', 'servo', { torque: '15 N·m', how: 'The nuts are in the engine bay, on the two studs of the brake servo.', level: 'estimated', note: 'Honda workshop manual (2002 to 2005): 2 nuts, their side and the torque. Position estimated.' }, [
    ['brake-master-nut-1', [1.2456, 0.695, 0.2985], [1, 0, 0]], ['brake-master-nut-2', [1.2456, 0.695, 0.3715], [1, 0, 0]]]),
  ...set('nut', 'Clutch master cylinder, nut', 'servo', { also: ['pedals'], torque: '13 N·m (8 x 1.25 mm)', how: 'The nuts are inside the car, above the clutch pedal, one on each side of its push rod.', level: 'estimated', note: 'Honda workshop manual (2002 to 2005): 2 nuts, their side and the torque. Position estimated.' }, [
    ['clutch-master-nut-1', [1.0984, 0.7265, 0.2085], [-1, 0, 0]], ['clutch-master-nut-2', [1.0984, 0.7265, 0.2555], [-1, 0, 0]]]),
]
