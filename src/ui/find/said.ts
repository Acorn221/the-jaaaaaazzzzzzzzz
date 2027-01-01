/** More everyday names, British and American, for things the finder already has. Kept apart from places.ts and spots.ts, which change whenever a part moves.
    The words count like `also` there. Only names of the thing itself, or of something that can be seen as part of it: never what merely sits near it. find.test.ts holds what has to come first. */
export const SAID: Record<string, string> = {
  // under the bonnet
  coolantTank: 'coolant reservoir bottle degas bottle', radiator: 'rad bottom hose radiator hose fan motor', battery: 'earth strap earth lead', loom: 'wiring harness engine harness', fuseBox: 'relay box engine fuse box',
  intake: 'intake pipe', airbox: 'air filter housing intake pipe resonator', belt: 'drivebelt drive belt serpentine belt', chain: 'timing chain tensioner chain guide', oilPump: 'oil pickup strainer', sump: 'sump gasket',
  rod: 'big end bearing conrod', waterPump: 'coolant pump', gbSlaveBody: 'clutch slave cylinder', servo: 'brake master cylinder', absUnit: 'abs module abs pump abs block',
  exhaust: 'exhaust hanger exhaust mount exhaust rubber middle silencer', wiperMotor: 'windscreen wiper motor wiper linkage', gbVssBody: 'vss vehicle speed sensor', lever: 'gear linkage gear cable shift cable shift linkage',
  // brakes, wheels, suspension
  brakeR: 'bleed nipple brake caliper rear', brakeF: 'bleed nipple brake caliper front brake hose', brakePipes: 'brake hose brake line', handbrake: 'hand brake lever handbrake cable', wheel: 'wheel trim hub cap alloy',
  strut: 'top mount strut mount front spring hub knuckle', subframe: 'stabiliser bar stabilizer bar stabiliser link stabilizer link crossmember', rearBeam: 'rear axle bush', toolKit: 'tool kit tools locking wheel nut',
  // cabin
  cluster: 'instrument cluster instrument panel clocks', steering: 'horn button steering column cover', doorTrim: 'electric window switch power window switch window button', pretensioner: 'seat belt inertia reel', beltAdjuster: 'seat belt height adjuster',
  seats: 'headrest head restraint seat belt buckle isofix', console: 'ashtray', mirrors: 'door mirror wing mirror', dash: 'dashboard instrument panel', hvDucts: 'air vent', roofLining: 'headliner', innerFender: 'wing liner wheel arch liner',
  // body
  doorSeal: 'weatherstrip weather strip', tailgate: 'high level brake light third brake light hatchback boot lid trunk lid heated rear window rear screen', gasStruts: 'boot struts tailgate strut',
}
