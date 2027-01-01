/** What wears beside an electrical circuit: circuit of the fault finder → parts of ageing.json. Shown at the first check of its page. */
const TAILGATE = ['tailgateLoom'], REAR = ['lampHolders'], DOOR = ['doorLoom']
export const ALSO: Record<string, string[]> = {
  abs: ['absWiring'], 'number-plate': TAILGATE, 'brake-high': TAILGATE, 'wiper-rear': TAILGATE, 'rear-screen': TAILGATE, 'boot-lamp': TAILGATE,
  'tail-left': REAR, 'tail-right': REAR, 'brake-left': REAR, 'brake-right': REAR, 'indicator-left': REAR, 'indicator-right': REAR, reversing: REAR, 'fog-rear': REAR,
  'window-driver': DOOR, 'window-passenger': DOOR, 'window-rear-left': DOOR, 'window-rear-right': DOOR, locking: DOOR,
}

/** Safety lines of our page for the same complaint, put at the top of theirs too: whoever opens only one of the two has to read the stricter one. */
export const STEER = 'If it binds, sticks or knocks, do not drive on. If only the help is gone, the steering still works but is heavy: have it checked before you drive on.'
export const GAS = 'Never open the pipes: the system is under pressure.'
export const SHUT = 'Do not drive with a door that does not stay shut.'
export const STOPS: Record<string, string> = { 'power-steering': STEER, ac: GAS, locking: SHUT }
