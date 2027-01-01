# Circuits: what feeds what, where it runs, what to replace

Car: UK Honda Jazz GD, 2008 facelift, 1.4 i-DSI SE manual. Written 31 December 2026. Research only; no source file was changed. The page loads `circuits.json`; this file explains it and holds the tables for checking.

Size: 55 circuits, 68 fuse slots (16 under the bonnet, 29 and 23 for the two cabin numberings), 18 relays, 100 runs and places. Level marks: 346 certain, 593 likely, 167 unknown.

## What matters most

- **The box under the bonnet is settled**: Honda's manual, the fuse sites and Honda's parts list for this car agree on every number and function. One rating is open: no. 16 is 15 A in Honda's fuse index and 10 A in Honda's engine diagram.
- **No cabin fuse number is proven for a 2008 UK car.** The 29-number table rests on two fuse sites that name no source and are counted as one. Every row has `confirmed: false`.
- **The quickest proof is a handbook page.** The European handbook (print code 32SAA650) has the cabin fuses at https://www.manualslib.com/manual/811004/Honda-Jazz.html?page=383 . The site is closed to automated reading, so a person has to open it. Search extracts of that page show no. 12 rear wiper, 18 rear fog, 27 socket and 28 locks, as in the 29-number table. An extract is not a source, so no level was raised for it.
- **Wire colours come from the 2002-2005 car.** None is certain for 2008. Colours at the engine are the weakest: this car has another engine computer and engine harness.
- **Nothing about pin numbers, wire sizes on the UK car, or colours at the electronic throttle is given**, because no source for this car was found.

## Schema of circuits.json

```ts
type Level = 'certain' | 'likely' | 'unknown'
// certain = Honda's manual and the fuse sites agree, or Honda's parts list for this exact car proves it
// likely  = only the 2002-2005 manual, only the fuse sites, or a related car says so
// unknown = no usable source: show "not known"
type FuseKey = `bonnet:${number}` | `cabin29:${number}` | `cabin23:${number}`
interface Fact { v: string | null; level: Level; src: string[]; note?: string }

interface Circuit {
  id; name; group; words: string[]
  fuses: FuseStep[]                       // in order from the battery
  relays: { id; level; src }[]; relaysNote?: string
  sameFuse: { fuse: FuseKey; circuits: string[]; text: string; level; confirmed }[]
  switch: Fact
  plugs: { at; ways: number | null; wires: { colour; job }[]; wiresFrom?; level; src; note? }[]
  earths: { id: string | null; level; src; note? }[]
  route: { runs: string[]; words: string | null; level; src }
  causes: { v; level; src }[]
  homeRepair: boolean; notHome?: 'airbag' | 'abs' | 'steering' | 'immobiliser' | 'fuel' | 'throttle'
  fuseWarning?: string; warning?: string; note?: string; checkLid: boolean
}
interface FuseStep {
  box: 'bonnet' | 'cabin'; job; wire: string | null; lid: null; level; confirmed: boolean; src; note?
  key?; no?; amps?; ampsAll?              // bonnet box
  byLayout?: { '29'?: Slot; '23'?: Slot } // cabin box. '29' missing = number not known: show the note
  candidates29?: number[]                 // ignition coils: [2, 24], show both
}
interface Slot { key; no; amps: number | null; ampsAll: number[]; level; confirmed; src; lid }

fuses:  { box; layout?; no; amps; ampsAll; ampsBy; ampsRejected?; feeds; circuits; provedBy; wire; lid; level; amps_level; confirmed; advice; warning?; src; note? }
relays: { name; box; position; slot; does; part; sameAs; level; confirmed; src; note?; olderBox? }
earths: { where; run; level; src }
runs:   { name; area; passes; cut; wires; wireSize; plugs; harness; harness_level; repairPlug (tag, estimated); drawn; homeRepair; notHome? (also 'throttle' | 'several'); note?; replaceWhole?; moreWires; level; src }
swapTest: { relays; text; level; src }       // one place, covers all five relays
buy, conflicts, rules, identify, sources
```

`moreWires: true` (runs and plugs) means the colour list is not complete: say "More wires than these run here." `replaceWhole: true` marks thick cables that must not be joined.

`amps` is null where two ratings remain; `ampsAll` holds both. `ampsRejected` and conflicts with `showCheckLid: false` are for us, not for the page. Runs use the ids of `cards.ts`; ids that start with `x-` are places the model does not draw. `slot` is the relay's place in the model.

Order of trust for a rating: Honda's parts list for this car, then Honda's fuse index. American values are never offered as a choice.

## Three example records

```json
{
 "id": "dip-left",
 "name": "Left headlamp, dipped beam",
 "group": "Front lamps",
 "words": [
  "left headlight not working",
  "passenger's side headlight out",
  "one headlight out",
  "low beam not working",
  "dipped beam",
  "headlamp",
  "headlight bulb"
 ],
 "fuses": [
  {
   "box": "bonnet",
   "key": "bonnet:1",
   "no": 1,
   "amps": 80,
   "ampsAll": [
    80
   ],
   "lid": null,
   "wire": null,
   "job": "Main fuse for the whole car",
   "level": "certain",
   "confirmed": true,
   "src": [
    "FD",
    "FR",
    "M-index",
    "P"
   ]
  },
  {
   "box": "bonnet",
   "key": "bonnet:13",
   "no": 13,
   "amps": 20,
   "ampsAll": [
    20
   ],
   "lid": null,
   "wire": "RED/YEL",
   "job": "Left headlamp, both beams",
   "level": "certain",
   "confirmed": true,
   "src": [
    "FD",
    "FR",
    "M-ext",
    "M-index",
    "P"
   ]
  }
 ],
 "relays": [
  {
   "id": "headlamp",
   "level": "certain",
   "src": [
    "M-ext",
    "M-box",
    "FD",
    "FR"
   ]
  }
 ],
 "sameFuse": [
  {
   "fuse": "bonnet:13",
   "circuits": [
    "main-left"
   ],
   "text": "This fuse is good if this still works: left headlamp, main beam.",
   "level": "certain",
   "confirmed": true
  }
 ],
 "switch": {
  "v": "Light stalk on the steering column",
  "level": "certain",
  "src": [
   "M-ext",
   "P"
  ]
 },
 "plugs": [
  {
   "at": "Back of the left headlamp bulb",
   "ways": 3,
   "wires": [
    {
     "colour": "RED/YEL",
     "job": "supply"
    },
    {
     "colour": "RED/WHT",
     "job": "dipped beam, back to the stalk"
    },
    {
     "colour": "RED/BLU",
     "job": "main beam, back to the stalk"
    }
   ],
   "level": "likely",
   "src": [
    "M-ext"
   ],
   "moreWires": false,
   "wiresFrom": "Honda diagram for the 2002-2005 car"
  }
 ],
 "earths": [
  {
   "id": "G401",
   "level": "likely",
   "src": [
    "M-ext"
   ],
   "note": "Reached through the stalk. The lamp has no earth wire of its own."
  }
 ],
 "route": {
  "runs": [
   "headlamp left",
   "front run bay"
  ],
  "words": "From the box under the bonnet forward to the right headlamp, then along the front panel to the left headlamp.",
  "level": "likely",
  "src": [
   "M-bay"
  ]
 },
 "causes": [
  {
   "v": "The bulb. Both beams of one lamp share a fuse, so if only one beam is out, it is not the fuse.",
   "level": "certain",
   "src": [
    "M-ext",
    "M-index",
    "FD",
    "FR"
   ]
  },
  {
   "v": "If both headlamps are out on the same beam: check both bulbs first, they often go soon after one another. Then look at the stalk.",
   "level": "likely",
   "src": [
    "M-ext"
   ]
  },
  {
   "v": "If both are out on both beams: look at the relay or the stalk.",
   "level": "likely",
   "src": [
    "M-ext"
   ]
  }
 ],
 "homeRepair": true,
 "checkLid": false
}

{
 "id": "window-driver",
 "name": "Driver's window",
 "group": "Windows and doors",
 "words": [
  "window won't go up",
  "window won't go down",
  "window stuck",
  "electric window not working",
  "driver's window"
 ],
 "fuses": [
  {
   "box": "bonnet",
   "key": "bonnet:1",
   "no": 1,
   "amps": 80,
   "ampsAll": [
    80
   ],
   "lid": null,
   "wire": null,
   "job": "Main fuse for the whole car",
   "level": "certain",
   "confirmed": true,
   "src": [
    "FD",
    "FR",
    "M-index",
    "P"
   ]
  },
  {
   "box": "bonnet",
   "key": "bonnet:6",
   "no": 6,
   "amps": 40,
   "ampsAll": [
    40
   ],
   "lid": null,
   "wire": "WHT",
   "job": "Feeds the window and lock fuses in the cabin box",
   "level": "certain",
   "confirmed": true,
   "src": [
    "FD",
    "FR",
    "M-index",
    "P"
   ]
  },
  {
   "box": "cabin",
   "byLayout": {
    "29": {
     "key": "cabin29:29",
     "no": 29,
     "amps": 20,
     "ampsAll": [
      20
     ],
     "level": "likely",
     "confirmed": false,
     "src": [
      "FD",
      "FR"
     ],
     "lid": "window, DR"
    },
    "23": {
     "key": "cabin23:2",
     "no": 2,
     "amps": 20,
     "ampsAll": [
      20
     ],
     "level": "likely",
     "confirmed": false,
     "src": [
      "M-index",
      "FD"
     ],
     "lid": null
    }
   },
   "lid": null,
   "wire": "GRN/WHT",
   "job": "Driver's window",
   "level": "likely",
   "confirmed": false,
   "src": [
    "FD",
    "FR",
    "M-index"
   ]
  }
 ],
 "relays": [
  {
   "id": "windows",
   "level": "likely",
   "src": [
    "M-index",
    "FD",
    "FR"
   ]
  }
 ],
 "sameFuse": [
  {
   "fuse": "bonnet:6",
   "circuits": [
    "window-passenger",
    "window-rear-left",
    "window-rear-right",
    "locking"
   ],
   "text": "This fuse is good if any of these still works: front passenger's window, left rear window, right rear window or central locking.",
   "level": "certain",
   "confirmed": true
  }
 ],
 "switch": {
  "v": "Main switch in the driver's door",
  "level": "certain",
  "src": [
   "P"
  ]
 },
 "plugs": [
  {
   "at": "Motor inside the door",
   "ways": null,
   "wires": [
    {
     "colour": "GRN/WHT",
     "job": "supply"
    }
   ],
   "level": "likely",
   "src": [
    "M-index"
   ],
   "note": "Colour as it leaves the fuse.",
   "moreWires": true,
   "wiresFrom": "Honda diagram for the 2002-2005 car"
  }
 ],
 "earths": [
  {
   "id": null,
   "level": "unknown",
   "src": []
  }
 ],
 "route": {
  "runs": [],
  "words": "From behind the dash into the front edge of the door, through a rubber sleeve between the hinges.",
  "level": "likely",
  "src": [
   "B",
   "U"
  ]
 },
 "causes": [
  {
   "v": "If no window works: the relay, or the fuse under the bonnet that feeds them all.",
   "level": "likely",
   "src": [
    "M-index"
   ]
  },
  {
   "v": "If the others work: its fuse, the switch, the motor or the wires in the door sleeve.",
   "level": "likely",
   "src": [
    "M-index"
   ]
  }
 ],
 "homeRepair": true,
 "checkLid": true
}

{
 "id": "airbags",
 "name": "Airbags and belt tensioners",
 "group": "Safety",
 "words": [
  "airbag light on",
  "SRS light",
  "seat belt light"
 ],
 "fuses": [
  {
   "box": "bonnet",
   "key": "bonnet:1",
   "no": 1,
   "amps": 80,
   "ampsAll": [
    80
   ],
   "lid": null,
   "wire": null,
   "job": "Main fuse for the whole car",
   "level": "certain",
   "confirmed": true,
   "src": [
    "FD",
    "FR",
    "M-index",
    "P"
   ]
  },
  {
   "box": "bonnet",
   "key": "bonnet:3",
   "no": 3,
   "amps": 50,
   "ampsAll": [
    50
   ],
   "lid": null,
   "wire": "WHT",
   "job": "Feeds the ignition switch",
   "level": "certain",
   "confirmed": true,
   "src": [
    "FD",
    "FR",
    "M-index",
    "P"
   ]
  },
  {
   "box": "cabin",
   "byLayout": {
    "29": {
     "key": "cabin29:13",
     "no": 13,
     "amps": 10,
     "ampsAll": [
      10
     ],
     "level": "likely",
     "confirmed": false,
     "src": [
      "FD",
      "FR"
     ],
     "lid": "airbag symbol"
    },
    "23": {
     "key": "cabin23:15",
     "no": 15,
     "amps": 10,
     "ampsAll": [
      10
     ],
     "level": "likely",
     "confirmed": false,
     "src": [
      "M-index",
      "FD"
     ],
     "lid": null
    }
   },
   "lid": null,
   "wire": "PNK",
   "job": "Airbag unit",
   "level": "likely",
   "confirmed": false,
   "src": [
    "FD",
    "FR",
    "M-index"
   ],
   "note": "The older cover has a second supply on no. 11."
  }
 ],
 "relays": [],
 "sameFuse": [
  {
   "fuse": "bonnet:3",
   "circuits": [
    "blower",
    "wiper-front",
    "reversing",
    "rear-screen"
   ],
   "text": "This fuse is good if any of these still works: heater blower, front wipers, reversing lamps or rear screen heater.",
   "level": "certain",
   "confirmed": true
  }
 ],
 "switch": {
  "v": null,
  "level": "unknown",
  "src": []
 },
 "plugs": [],
 "earths": [
  {
   "id": null,
   "level": "unknown",
   "src": []
  }
 ],
 "route": {
  "runs": [
   "seat airbag right",
   "seat airbag left",
   "seat buckle right",
   "seat buckle left",
   "tensioner right",
   "tensioner left",
   "crash sensor right",
   "crash sensor left"
  ],
  "words": "Under the front seats and at the foot of the centre pillars.",
  "level": "likely",
  "src": [
   "M-floor",
   "B"
  ]
 },
 "causes": [],
 "homeRepair": false,
 "relaysNote": "No relay named by any source.",
 "notHome": "airbag",
 "checkLid": true,
 "fuseWarning": "Do not take this fuse out or measure on it: leave it to a garage."
}
```

## Which cabin box is it?

- Look at the highest number on the fuse cover under the steering wheel: 29 or 23.
- 29 numbers: an upper row of 21 upright fuses and a lower row of 8 lying flat.
- 23 numbers: two rows, all upright.
- To be sure: ignition off, take out the 12 V socket fuse (no. 27 on the 29-number cover, no. 8 on the 23-number cover). Turn the key on and see if the socket is dead. Key off, and put the fuse back.
- Until this is done, take every other cabin number only as a pointer.

## (a) Fuses and what they feed

### Under the bonnet

| No. | A | Feeds | Wire | Note | Level | Sources |
|---|---|---|---|---|---|---|
| 1 | 80 | Main fuse: everything except the starter motor, power steering supply and the horn and brake lamp fuse | - | Bolted. Honda's diagrams take no. 2 and no. 16 from the battery before this fuse. | certain | FD, FR, M-index, P, US |
| 2 | 40 | Power steering | WHT/BLU | - | certain | FD, FR, M-eps, M-index, P |
| 3 | 50 | Ignition switch, and through it every fuse that is live only with the key on | WHT | Bolted. | certain | FD, FR, M-index, P, US |
| 4 | 40 | ABS unit | WHT/RED | - | certain | FD, FR, M-index, P |
| 5 | 40 | Heater blower | WHT/BLU | - | certain | FD, FR, M-blow, M-index, P, US |
| 6 | 40 | The window and central locking fuses in the cabin box | WHT | - | certain | FD, FR, M-index, P, US |
| 7 | 30 | Mirror heaters; Sunroof, if fitted | BLU/RED | One site adds the front fog lamps. | certain | FD, FR, M-index, P, US |
| 8 | 15 | Radio memory; Room lamps; Boot lamp; Instruments; Diagnostic socket; Remote locking receiver; Immobiliser | WHT/RED | - | certain, rating likely | FD, FR, M-gauge, M-index |
| 9 | 10 | Side lamps; Tail lamps; Number plate lamps; Dash lights | RED/BLK | - | certain, rating likely | FD, FR, M-ext, M-index |
| 10 | 20 | Radiator fan | BLU/BLK | - | certain | FD, FR, M-ac, M-index, P |
| 11 | 30 | Air conditioning fan; Air conditioning compressor | BLU/YEL (fan), BLU/RED (compressor) | - | certain | FD, FR, M-ac, M-index, P, US |
| 12 | 20 | Right headlamp, both beams | RED | - | certain | FD, FR, M-ext, M-index, P, US |
| 13 | 20 | Left headlamp, both beams; Main beam light in the instruments | RED/YEL | - | certain | FD, FR, M-ext, M-index, P, US |
| 14 | 10 | Hazard lights and the flasher in the instruments | WHT/BLK | - | certain | FD, FR, M-index, P, US |
| 15 | 30 | ABS unit | WHT/GRN | - | certain | FD, FR, M-index, P, US |
| 16 | 10 or 15 | Horn; Brake lamps; High brake lamp | WHT/GRN (brake lamps), BLU/RED (horn) | Honda prints 15 A in its fuse index and 10 A in its engine diagram. | certain, rating likely | FD, FR, M-index, M-inj, US |

### Cabin, 29-number cover (likely this car, no row confirmed)

| No. | A | Feeds | Wire | On the cover | Level | Sources |
|---|---|---|---|---|---|---|
| 1 | 10 | Reversing lamps | - | lamp symbol | likely | FD, FR |
| 2 | 15 | Ignition coils | - | book symbol | likely | FD, FR |
| 3 | 7.5 or 10 | Instruments | - | gauge symbol | likely | FD, FR |
| 4 | 10 | Indicators | - | two arrows | likely | FD, FR |
| 5 | 7.5 | Electronic throttle | - | book symbol | likely | FD, FR |
| 6 | 20 | Front wipers | - | windscreen wiper symbol | likely | FD, FR |
| 7 | - | Not known | - | - | unknown | FD, FR |
| 8 | - | Not known | - | - | unknown | FD, FR |
| 9 | 20 | Rear screen heater | - | rear screen symbol | likely | FD, FR |
| 10 | 7.5 | Heater and air conditioning controls | - | book symbol | likely | FD, FR |
| 11 | 15 | Fuel pump | - | engine symbol | likely | FD, FR |
| 12 | 10 | Rear wiper | - | rear wiper symbol | likely | FD, FR |
| 13 | 10 | Airbags and belt tensioners | - | airbag symbol | likely | FD, FR |
| 14 | 15 | Engine computer supply | - | engine symbol | likely | FD, FR |
| 15 | 20 | Left rear window | - | window, RR L | likely | FD, FR |
| 16 | 20 | Right rear window | - | window, RR R | likely | FD, FR |
| 17 | 20 | Front passenger's window | - | window, AS | likely | FD, FR |
| 18 | 10 | Rear fog lamp | - | book symbol | likely | FD, FR |
| 19 | 20 | Sunroof; one site adds the mirror heaters | - | book symbol | likely | FD, FR |
| 20 | - | Not known | - | - | unknown | FD, FR |
| 21 | 20 | Front fog lamps, if fitted | - | front fog symbol | likely | FD, FR |
| 22 | - | Not known | - | - | unknown | FD, FR |
| 23 | - | Not known | - | - | unknown | FD, FR |
| 24 | 15 | Ignition coils | - | book symbol | likely | FD, FR |
| 25 | 7.5 | ABS | - | VSA | likely | FD, FR |
| 26 | 7.5 | Radio, or a socket | - | radio symbol | likely | FD, FR |
| 27 | 15 | 12 V socket | - | cigarette lighter symbol | likely | FD, FR |
| 28 | 20 | Central locking | - | door lock symbol | likely | FD, FR |
| 29 | 20 | Driver's window | - | window, DR | likely | FD, FR |

### Cabin, 23-number cover (older cars)

| No. | A | Feeds | Wire | Note | Level | Sources |
|---|---|---|---|---|---|---|
| 1 | - | Not used | - | - | likely | M-index, FD |
| 2 | 20 | Driver's window | GRN/WHT | - | likely | M-index, FD |
| 3 | 20 | Central locking | WHT | - | likely | M-index, FD |
| 4 | 20 | Right rear window | YEL/BLU | - | likely | M-index, FD |
| 5 | 10 | Reversing lamps; Rear fog lamp; Indicators | YEL | - | likely | M-index, FD |
| 6 | - | Not used | - | - | likely | M-index, FD |
| 7 | 15 | Front ignition coils | BLK/WHT | - | likely | M-index, FD |
| 8 | 15 | 12 V socket | YEL/GRN | - | likely | M-index, FD |
| 9 | 15 | Rear ignition coils | BLK/RED | - | likely | M-index, FD |
| 10 | 20 | Front and rear wipers; Washers | GRN/BLK | - | likely | M-index, FD |
| 11 | 15 | Fuel pump; Engine computer; Airbag unit | BLK/YEL | - | likely | M-index, FD |
| 12 | 20 | Rear screen heater | BLK/ORN | - | likely | M-index, FD |
| 13 | 20 | Left rear window | YEL/RED | - | likely | M-index, FD |
| 14 | 20 | Front passenger's window | GRN/BLK | - | likely | M-index, FD |
| 15 | 10 | Airbag unit | PNK | - | likely | M-index, FD |
| 16 | 7.5 | Instruments; Alternator control; ABS unit; Power steering unit; Oxygen sensors; Headlamp height; Immobiliser; Speed sensor | YEL | - | likely | M-index, FD |
| 17 | 7.5 | Radio | - | - | likely | M-index, FD |
| 18 | - | Not used | - | - | likely | M-index, FD |
| 19 | - | Not used | - | - | likely | M-index, FD |
| 20 | 15 | Injectors; Engine computer; Crankshaft and camshaft sensors; Main relays | - | - | likely | M-index, FD |
| 21 | 10 | Window control and window relay; Rear wiper motor | - | - | likely | M-index, FD |
| 22 | 7.5 | Heater and air conditioning controls; Fan relays; Mirrors | BLK/YEL | Honda prints 7.5 A; one site prints 10 A. | likely | M-index, FD |
| 23 | - | Not used | - | - | likely | M-index, FD |

The "on the cover" symbols are from a redrawn cover on fuseandrelay.com, car unknown. What is printed on this car's own cover is not known.

## Circuits at a glance

| Circuit | Fuses: B bonnet, C cabin 29 | Relay | Earth | Not at home |
|---|---|---|---|---|
| Left headlamp, dipped beam | B1, B13 | Headlamp relay | G401 | - |
| Left headlamp, main beam | B1, B13 | Headlamp relay | G401 | - |
| Right headlamp, dipped beam | B1, B12 | Headlamp relay | G401 | - |
| Right headlamp, main beam | B1, B12 | Headlamp relay | G401 | - |
| Left front side lamp | B1, B9 | Side and tail lamp relay | G301 | - |
| Right front side lamp | B1, B9 | Side and tail lamp relay | G201 | - |
| Left tail lamp | B1, B9 | Side and tail lamp relay | G502 | - |
| Right tail lamp | B1, B9 | Side and tail lamp relay | G502 | - |
| Number plate lamps | B1, B9 | Side and tail lamp relay | G502 | - |
| Dash and switch lights | B1, B9 | Side and tail lamp relay | G401 | - |
| Left indicators | B1, B3, C4 (older: 5), B14 | The flasher is built into the instruments. There is no separate flasher relay. | not known | - |
| Right indicators | B1, B3, C4 (older: 5), B14 | The flasher is built into the instruments. There is no separate flasher relay. | not known | - |
| Hazard lights | B1, B14 | The flasher is built into the instruments. There is no separate flasher relay. | not known | - |
| Left brake lamp | B16 | No relay in this circuit. | G502 | - |
| Right brake lamp | B16 | No relay in this circuit. | G502 | - |
| High brake lamp | B16 | No relay in this circuit. | not known | - |
| Reversing lamps | B1, B3, C1 (older: 5) | Manual cars have no relay here, although some lists show one. | G502 | - |
| Rear fog lamp | B1, B3, C18 (older: 5) | Rear fog lamp relay | not known | - |
| Front fog lamps, if fitted | B1, C21 | Front fog lamp relay | not known | - |
| Room lamps | B1, B8 | No relay in the diagram. | not known | - |
| Boot lamp | B1, B8 | No relay in the diagram. | G502 | - |
| Horn | B16 | Horn relay | not known | - |
| Front wipers | B1, B3, C6 (older: 10) | No relay named by any source. | not known | - |
| Screen washers, front and rear | B1, B3, C? (older: 10) | No relay named by any source. | not known | - |
| Rear wiper | B1, B3, C12 (older: 10) | A timer unit works the pauses; no relay is named. | not known | - |
| Driver's window | B1, B6, C29 (older: 2) | Electric window relay | not known | - |
| Front passenger's window | B1, B6, C17 (older: 14) | Electric window relay | not known | - |
| Left rear window | B1, B6, C15 (older: 13) | Electric window relay | not known | - |
| Right rear window | B1, B6, C16 (older: 4) | Electric window relay | not known | - |
| Central locking | B1, B6, C28 (older: 3) | Door lock relay, Door unlock relay | not known | - |
| Door mirrors, adjustment | B1, B3, C? (older: 22) | No relay for the adjustment in the index. | not known | - |
| Mirror heaters | B1, B7, C19 (older: 22) | Mirror heater relay | not known | - |
| Rear screen heater | B1, B3, C9 (older: 12) | No source names a relay. | not known | - |
| Heater blower | B1, B5, B3, C10 (older: 22) | Heater blower relay | G402 | - |
| Air conditioning compressor | B1, B11, B3, C10 (older: 22) | Air conditioning compressor relay | not known | - |
| Air conditioning fan | B1, B11, B3, C10 (older: 22) | Air conditioning fan relay | G301 | - |
| Radiator fan | B1, B10, B3, C10 (older: 22) | Radiator fan relay | G301 | - |
| Radio | B1, B8, B3, C26 (older: 17) | No relay named by any source. | not known | - |
| 12 V socket | B1, B3, C27 (older: 8) | No relay named by any source. | not known | - |
| Instruments | B1, B8, B3, C3 (older: 16) | No relay in the diagram. | G401 | - |
| Starter | B1, B3 | Manual cars have no starter relay. | G3 | - |
| Charging | B1, B3, C? (older: 16) | No relay in the diagram. | G2 | - |
| Ignition coils, front row | B1, B3, C2 and C24 (older: 7) | No relay in the diagram. | G101 | - |
| Ignition coils, rear row | B1, B3, C2 and C24 (older: 9) | No relay in the diagram. | G101 | - |
| Injectors | B1, B3, C14 (older: 20) | Engine main relay 1 | G101 | - |
| Fuel pump | B1, B3, C11 (older: 11) | Engine main relay 2 | G402 | fuel |
| Engine computer | B1, B3, C14 (older: 20), C? (older: 11) | Engine main relay 1 | G101 | - |
| Electronic throttle | B1, C5 | not known | not known | throttle |
| Oxygen sensors | B1, B3, C? (older: 16) | No relay in the diagram. | G101 | - |
| ABS | B1, B4, B15, B3, C25 (older: 16) | No relay named by any source. | not known | abs |
| Power steering | B2, B1, B3, C? (older: 16) | Power steering motor relay | G451 | steering |
| Airbags and belt tensioners | B1, B3, C13 (older: 15) | No relay named by any source. | not known | airbag |
| Immobiliser | B1, B8, B3, C? (older: 16) | It works through engine main relay 2, which feeds the fuel pump. | not known | immobiliser |
| Diagnostic socket | B1, B8 | No relay in the diagram. | G402 | - |
| Headlamp height adjustment | B1, B3, C? (older: 16) | No relay named by any source. | not known | - |

## Earth points

| Point | Where | Level |
|---|---|---|
| G1 | On the body beside the battery | likely |
| G2 | At the right engine mounting | likely |
| G3 | From the gearbox to the front of the body | likely |
| G101 | On the engine, gearbox end | likely |
| G201 | Right front corner of the engine bay, near the headlamp | likely |
| G202 | On the front panel, right of the middle | likely |
| G301 | Left front corner of the engine bay, by the headlamp | likely |
| G501 | Left sill, just behind the centre pillar | likely |
| G502 | Right sill, just behind the centre pillar | likely |
| G401 | Behind the middle of the dash, on its steel beam (American car; side estimated) | related car; still unknown in circuits.json |
| G402 | Same place as G401, next bolt (American car; side estimated) | related car; still unknown in circuits.json |
| G451 | Under the driver's side of the dash, by the steering control unit (American car; estimated) | related car; still unknown in circuits.json |

## Check against Honda's 2008 American manual (1 January 2027)

Source: Honda 2008 US manual, pages 1558, 1559, 1638, 1639, 10133 and the circuit diagrams named below. American car: 1.5, left-hand drive. **No fuse number, rating or earth in circuits.json was changed.**

### Fuses under the bonnet: same 16 numbers and uses

Only no. 7 differs in use: mirror heaters here, optional equipment there.

| No. | Ours | US 2008 |
|---|---|---|
| 2 steering | 40 A | 60 A |
| 4 ABS | 40 A (one site 50) | 30 A |
| 5 blower | 40 A (one site 50) | 40 A |
| 8 radio, room lamps | 15 A (one site 10) | 10 A |
| 9 side lights | 10 A (one site 30) | 30 A; it feeds cabin 22 (10 A), which feeds the lamps. Ours has no cabin fuse in that circuit |
| 10 radiator fan | 20 A | 30 A |
| 16 horn, brake lamps | 15 A (diagram 10) | 15 A |

### Cabin fuses: the 29-number cover fits

The American box has the same numbers for 1 reversing, 3 instruments, 4 indicators, 6 front wipers, 9 rear screen, 10 heater and mirrors, 11 fuel pump, 12 rear wiper, 13 airbags, 14 engine supply, 15 to 17 windows, 21 front fog, 25 ABS, 26 radio, 27 socket, 28 locks and 29 driver's window. That is 19 of our numbered rows, from a Honda source. It supports the 29-number layout for a 2008 car; it does not prove it for the UK, so every row stays unconfirmed.

| No. | Ours | US 2008 |
|---|---|---|
| 2 | Ignition coils, 15 A | Not used; the coils are on 33, 15 A, through a relay |
| 3 | 7.5 or 10 A | 10 A |
| 5 | Electronic throttle, 7.5 A | Not used; the throttle is on 32, 15 A, through a relay |
| 6 | 20 A | 30 A. Also feeds both washer pumps |
| 7 | Not known | Airbags (second feed), 10 A |
| 12 | Rear wiper | Rear wiper, and the coil of the window relay and the main window switch |
| 18 | Rear fog lamp, 10 A | Tyre pressure unit or daytime lamps |
| 19 | Sunroof | Not used |
| 22 | Not known | Side and tail lamps, 10 A |
| 23 | No row | Front oxygen sensor, 10 A |
| 24 | Ignition coils, 15 A | Not used |

### How the circuits are fed on the American car

| Circuit | Way | Earth | Picture |
|---|---|---|---|
| Starter | Bonnet 1, 3, ignition switch, starter cut relay in the cabin box, plug C101, solenoid. The relay's coil is earthed by the clutch pedal switch. Not proven for the UK manual | G403 | G05453996 |
| Charging | Alternator to bonnet 1; control wires to the engine computer; cabin 3 feeds the regulator | Engine | G05454045 |
| Fans | Bonnet 10 and 11, a relay each. The engine computer switches both relays with one wire; cabin 10 feeds their coils | G301 | G05454416 |
| Blower | Bonnet 5, blower relay in the cabin box, motor, resistor, fan switch | G402 (relay), G403 (switch) | G05456469 |
| Headlamps | Bonnet 9 holds the relay's coil; the relay feeds 12 and 13; the stalk switches the earth side | G402 | G05456617 |
| Brake lamps | Bonnet 16, pedal switch, three lamps | G501 | G05456621 |
| Reversing | Cabin 1, switch on the gearbox | G501 | G05456622 |
| Front wipers | Cabin 6, stalk, motor | G301, G402 | G05456679 |
| Rear wiper | Cabin 12 to the motor; the stalk switches the earth side | G501, G403 | G05456680 |
| Horn | Bonnet 16, horn relay; the wheel pad earths the coil | Its own bracket | G05456605 |
| Windows | Bonnet 6, window relay, cabin 15 to 17; the driver's window has cabin 29 straight from bonnet 6 | G402 | G05456660, 61 |
| Locks | Bonnet 6, cabin 28, three relays (lock, driver's unlock, others' unlock) worked by the instrument cluster | G402 | G05456581 to 83 |
| Rear screen | Cabin 9, relay beside the cabin box, glass. Ours names no relay | G501 | G05456737 |

### Worth changing in circuits.json, by whoever owns it

1. Done: `runs['compressor clutch']` is on the engine bay harness, "likely". Two Honda drawings show it (UK 503DBAD02, US G05456552).
2. `fuel-pump` route: names `console plug` and `floor crossing`. The American pump is on the dash harness, and the console plug is most likely the airbag unit's.
3. `earths` G401, G402, G451: places above. The American G401 is the radio only and G402 takes the instruments and lamps; the UK diagrams put the instruments on G401, so the numbers are not the same on both cars.

## (b) Relays

| Relay | Position | Older box | Honda number | Same number as | Level |
|---|---|---|---|---|---|
| Headlamp relay | Under the bonnet: Alone in the middle, next to fuses 12 and 13 | - | 39794-S04-003 or 39794-S04-014 | Air conditioning compressor relay; Air conditioning fan relay; Horn relay; Radiator fan relay | likely |
| Air conditioning compressor relay | Under the bonnet: Row of four, nearest fuses 7 to 11 | - | 39794-S04-003 or 39794-S04-014 | Headlamp relay; Air conditioning fan relay; Horn relay; Radiator fan relay | likely |
| Air conditioning fan relay | Under the bonnet: Row of four, second | - | 39794-S04-003 or 39794-S04-014 | Headlamp relay; Air conditioning compressor relay; Horn relay; Radiator fan relay | likely |
| Horn relay | Under the bonnet: Row of four, third | - | 39794-S04-003 or 39794-S04-014 | Headlamp relay; Air conditioning compressor relay; Air conditioning fan relay; Radiator fan relay | likely |
| Radiator fan relay | Under the bonnet: Row of four, fourth, next to fuse 2 | - | 39794-S04-003 or 39794-S04-014 | Headlamp relay; Air conditioning compressor relay; Air conditioning fan relay; Horn relay | likely |
| Rear fog lamp relay | No. 1 on the 29-number cover | - | not known | - | likely |
| Front fog lamp relay | No. 2 on the 29-number cover | - | not known | - | likely |
| Side and tail lamp relay | No. 5 on the 29-number cover | On the back of the box | not known | - | likely |
| Mirror heater relay | No. 7 on the 29-number cover | On the back of the box | not known | - | likely |
| Starter relay | No. 12 on the 29-number cover | - | not known | - | likely |
| Electric window relay | No. 13 on the 29-number cover | On the front of the box, left | not known | - | likely |
| Heater blower relay | No. 14 on the 29-number cover | On the back of the box | not known | - | likely |
| Reversing lamp relay | No. 15 on the 29-number cover | - | not known | - | likely |
| Engine main relay 1 | not known on the 29-number box | On the back of the box, bottom right | not known | - | unknown |
| Engine main relay 2 | not known on the 29-number box | On the back of the box, above main relay 1 | not known | - | unknown |
| Door lock relay | not known on the 29-number box | On the back of the box | not known | - | unknown |
| Door unlock relay | not known on the 29-number box | On the back of the box | not known | - | unknown |
| Power steering motor relay | Beside the steering control unit, behind the dash | - | not known | - | likely |

Relay test: ignition off. Take out the relay you suspect and one of the other four in the box under the bonnet. Only if the numbers printed on both are the same, swap them. If the fault moves with the relay, the relay is bad. Put them back as they were.

Swap test: only the five under the bonnet. Honda's list shows one kind for that box, in two makes, without a quantity, so the numbers on the two relays must be compared first. For the cabin box Honda lists four kinds (39794-SDA-A02 or -A05, -SDA-004, -SDA-902, -S10-003) but not their places, so no swap is offered. No source names a relay for the rear screen heater or the wipers.

## (c) Runs and places: what passes, what fails, what to buy

### Engine bay front

| Id | Fails if cut | Wires | Plugs | Harness | Repair plug and wire size (estimated) | Note | Level |
|---|---|---|---|---|---|---|---|
| oil pressure switch | The oil warning light no longer warns. | YEL/RED warning light | 1-wire plug on the switch | 32110-PWE-E03 | none found | - | likely |
| C122 | Charging or the battery light. | BLK/YEL supply; WHT/BLU battery light; WHT/GRN control; WHT/RED control | 4-pin plug on the alternator | 32110-PWE-E03 | none found | - | likely |
| starter solenoid | The starter does not turn. | BLK/WHT start signal | Plug on the starter | 32110-PWE-E03 | none found | - | likely |
| compressor clutch | The air conditioning does not cool. | BLU/RED supply | Plug on the compressor | 32200-SAA-E14 (likely) | none found | - | likely |
| low run | Alternator control. The start wire. Oil warning light. Knock sensor. | - | - | 32110-PWE-E03 | none found | - | likely |
| battery to starter | The starter does not turn. | BLK/RED thick cable | Clamp on the battery; Bolted on the starter | 32410-SAA-E01 | No plug. The cable is sold on its own. | Thick cable: never join it, replace the whole cable. No fuse protects it. Take the clamp off the minus pole of the battery first. | likely |
| alternator cable | The battery is no longer charged. | WHT thick cable | Bolted on the alternator; Bolted in the fuse box | 32110-PWE-E03 | No plug. | Thick cable: never join it, replace the whole cable. The battery end is behind the main fuse; the alternator end is not protected from the alternator. Take the clamp off the minus pole of the battery first. | likely |
| G1 | Everything in the car is dead. | - | Bolted at both ends | 32600-SAA-900 | No plug. | Thick cable: never join it, replace the whole cable. Take the clamp off the minus pole of the battery first. | likely |
| G3 | The engine loses an earth: starter and charging suffer. | - | Bolted at both ends | 32601-SEL-920 | No plug. | Thick cable: never join it, replace the whole cable. Take the clamp off the minus pole of the battery first. | likely |
| G201 | Right front side lamp. Brake fluid warning. Load sensor in the fuse box. | BLK earth | Ring under a bolt | 32200-SAA-E14 | No plug. Clean the ring and the bolt. | - | likely |
| front run bay | Left headlamp and side lamp. Both cooling fans. Horn. Washers. Front indicators. Perhaps a front crash sensor. | - | - | 32200-SAA-E14 | none found | Leave wires in a yellow sleeve, and those of the ABS, alone. | likely |
| headlamp right | Right headlamp, both beams. | RED supply; RED/WHT dipped beam; RED/BLU main beam | 3-pin plug on the bulb | 32200-SAA-E14 | Plug 04321-S2G-305, wires with pins 04320-SP0-G10 and 04320-SP0-K10, 1.25 mm2 | - | likely |
| headlamp left | Left headlamp, both beams. | RED/YEL supply; RED/WHT dipped beam; RED/BLU main beam | 3-pin plug on the bulb | 32200-SAA-E14 | Plug 04321-S2G-305, wires with pins 04320-SP0-G10 and 04320-SP0-K10, 1.25 mm2 | - | likely |
| condenser fan | The air conditioning fan. | BLU/YEL supply; BLK earth | 2-pin plug on the fan | 32200-SAA-E14 | Plug 04321-SM4-305, wires with pins 04320-SP0-N10, 2.0 mm2 | - | likely |
| radiator fan | The radiator fan: the engine can overheat. | BLU/BLK supply; BLK earth | 2-pin plug on the fan | 32200-SAA-E14 | Plug 04321-SM4-305, wires with pins 04320-SP0-N10, 2.0 mm2 | - | likely |
| abs unit; not at home: abs | ABS stops working. The ABS light comes on. | YEL supply with the key on; WHT/GRN relay supply; WHT/RED motor supply; BLK earth | 25-pin plug on the unit | 32200-SAA-E14 | none found | - | likely |
| front wheel sensor right; not at home: abs | ABS stops working. The ABS light comes on. | BLU and GRN/BLK signal, at the ABS unit | 2-pin plug in the engine bay | 32200-SAA-E14 | none found | - | likely |
| front wheel sensor left; not at home: abs | ABS stops working. The ABS light comes on. | BRN/WHT and BLU/ORN signal, at the ABS unit | 2-pin plug in the engine bay | 32200-SAA-E14 | none found | - | likely |
| ac pressure switch | The air conditioning compressor does not switch on. | BLU/WHT to the engine computer; BLU from the button | 2-pin plug on the pipe | 32200-SAA-E14 | none found | - | likely |
| x-wing-right | Both headlamps. Front side lamps and indicators. Cooling fans. Horn and washers. Perhaps ABS. Perhaps a front crash sensor. | - | - | 32200-SAA-E14 | none found | Leave wires in a yellow sleeve, and those of the ABS, alone. | likely |
| x-horn | Horn. | BLU/RED supply | 1-pin plug on the horn | 32200-SAA-E14 | Plug 04321-S87-305, wires with pins 04320-SP0-U10, 1.25 mm2 | - | likely |
| x-washers | Front or rear washer. | GRN/BLK supply | 2-pin plug on each pump | 32200-SAA-E14 | Front pump plug 04321-SM4-405, rear pump plug 04321-SM4-309; wires with pins 04320-SP0-U00, 2.0 mm2 | - | likely |
| front indicator right, front indicator left | The front indicator of that side. | - | 2-pin plug on the headlamp | 32200-SAA-E14 | Plug 04321-S5A-305, wires with pins 04320-S5A-A00, 1.25 mm2 | - | likely |
| sidelight right, sidelight left | The front side lamp of that side. | RED/BLK supply; BLK earth | 2-pin plug on the headlamp | 32200-SAA-E14 | Plug 04321-SM4-309, wires with pins 04320-SP0-S00, 0.5 mm2 | - | likely |
| x-front-crash (not drawn); not at home: airbag | A front crash sensor. The airbag light comes on. | - | 2-pin plug on each sensor | 32118-SAA-E21 | none found | - | likely |

### Engine

| Id | Fails if cut | Wires | Plugs | Harness | Repair plug and wire size (estimated) | Note | Level |
|---|---|---|---|---|---|---|---|
| C130 | The front spark plug of cylinder 1. | BLK/YEL supply; WHT signal; BLK earth | 3-pin plug on the coil | 32110-PWE-E03 | none found | - | likely |
| C128 | The front spark plug of cylinder 2. | BLK/YEL supply; WHT/GRN signal; BLK earth | 3-pin plug on the coil | 32110-PWE-E03 | none found | - | likely |
| C126 | The front spark plug of cylinder 3. | BLK/YEL supply; WHT/BLK signal; BLK earth | 3-pin plug on the coil | 32110-PWE-E03 | none found | - | likely |
| C124 | The front spark plug of cylinder 4. | BLK/YEL supply; WHT/BLU signal; BLK earth | 3-pin plug on the coil | 32110-PWE-E03 | none found | - | likely |
| C129 | Fuel for cylinder 1. | YEL/BLK supply; BRN signal | 2-pin plug on the injector | 32110-PWE-E03 | none found | - | likely |
| C127 | Fuel for cylinder 2. | YEL/BLK supply; RED signal | 2-pin plug on the injector | 32110-PWE-E03 | none found | - | likely |
| C125 | Fuel for cylinder 3. | YEL/BLK supply; BLU signal | 2-pin plug on the injector | 32110-PWE-E03 | none found | - | likely |
| C123 | Fuel for cylinder 4. | YEL/BLK supply; YEL signal | 2-pin plug on the injector | 32110-PWE-E03 | none found | - | likely |
| C131 | The exhaust gas valve. The engine light may come on. | YEL/GRN 5 V supply; WHT/BLK position; GRN/BLK sensor earth; PNK valve; BLK earth | Plug on the valve | 32110-PWE-E03 | none found | - | likely |
| throttle body; not at home: throttle | The electronic throttle. | - | 6-pin plug under the throttle body | 32110-PWE-E03 | none found | A bad joint here can change how the car pulls away. Leave it to a garage. | unknown |
| pedal sensor; not at home: throttle | The signal of the accelerator pedal. | - | Plug on the sensor | 32110-PWE-E03 | none found | A bad joint here can change how the car pulls away. Leave it to a garage. | unknown |
| C119 | The valve for tank vapours. | BLK/YEL supply; RED/YEL signal | 2-pin plug on the valve | 32110-PWE-E03 | none found | - | likely |
| C120 | The intake pressure signal. | - | Plug on the sensor | 32110-PWE-E03 | none found | - | unknown |
| C104 | The coolant temperature signal. | GRN/BLK sensor earth; RED/WHT signal | 2-pin plug on the sensor | 32110-PWE-E03 | none found | - | likely |
| C105 | The camshaft signal. | YEL/BLK supply; GRN signal; BRN/BLK earth | 3-pin plug on the sensor | 32110-PWE-E03 | none found | - | likely |
| C136 | The crankshaft signal. | YEL/BLK supply; BLU signal; BRN/BLK earth | 3-pin plug on the sensor | 32110-PWE-E03 | none found | - | likely |
| C121 | The knock signal. | - | Plug on the sensor | 32110-PWE-E03 | none found | - | unknown |
| C103 | The speedometer and the speed signal. | BLK/YEL supply; BLU/WHT signal; BLK earth | 3-pin plug on the gearbox | 32110-PWE-E03 | none found | - | likely |
| reversing lamp switch | Both reversing lamps. | YEL supply; GRN/WHT to the lamps | 2-pin plug on the gearbox | 32110-PWE-E03 | none found | - | likely |
| front run | Front ignition coils. Injectors. Sensors on the intake. | - | - | 32110-PWE-E03 | none found | - | likely |
| cover run | Part of the engine wiring. Which wires pass here is not known. | - | - | 32110-PWE-E03 | none found | - | unknown |
| G101 | The engine may not run: this is the earth of all coils and of the engine computer. | BLK earth; BRN/BLK sensor earth | Ring under a bolt | 32110-PWE-E03 | No plug. Clean the ring and the bolt. | - | likely |
| G2 | The engine loses an earth: starter and charging suffer. | - | Bolted at both ends | - | No plug. | Thick cable: never join it, replace the whole cable. Take the clamp off the minus pole of the battery first. | likely |

### Behind the engine

| Id | Fails if cut | Wires | Plugs | Harness | Repair plug and wire size (estimated) | Note | Level |
|---|---|---|---|---|---|---|---|
| C135 | The rear spark plug of cylinder 1. | BLK/YEL supply; WHT signal; BLK earth | 3-pin plug on the coil | 32110-PWE-E03 | none found | - | likely |
| C134 | The rear spark plug of cylinder 2. | BLK/YEL supply; WHT/GRN signal; BLK earth | 3-pin plug on the coil | 32110-PWE-E03 | none found | - | likely |
| C133 | The rear spark plug of cylinder 3. | BLK/YEL supply; WHT/BLK signal; BLK earth | 3-pin plug on the coil | 32110-PWE-E03 | none found | - | likely |
| C132 | The rear spark plug of cylinder 4. | BLK/YEL supply; WHT/BLU signal; BLK earth | 3-pin plug on the coil | 32110-PWE-E03 | none found | - | likely |
| C102 | The front oxygen sensor. The engine light may come on. | WHT signal; GRN/BLK sensor earth; BLK/WHT heater; BLK/YEL heater supply | 4-pin plug | 32110-PWE-E03 | none found | - | likely |
| rear run | Rear ignition coils: the engine misfires. | - | - | 32110-PWE-E03 | none found | - | likely |
| cabin run; not at home: throttle | Almost anything on the engine: it may not start. Reversing lamps. Charging. | - | - | 32110-PWE-E03 | none found | The throttle wires are in this bundle. Leave it to a garage. | likely |
| battery to box | Everything in the car is dead. | - | Clamp on the battery; Bolted in the fuse box | 32200-SAA-E14 | No plug. Honda sells it with the engine bay harness. | Thick cable: never join it, replace the whole cable. No fuse protects it. Take the clamp off the minus pole of the battery first. | likely |
| x-bulkhead-right; not at home: several | Supply from the bonnet box to the cabin: ignition switch, windows, locks, radio, brake lamps. | - | - | 32200-SAA-E14 | none found | The brake lamp supply, the ignition supply and the power steering cable are here. Leave it to a garage. | likely |
| x-steering-cord (not drawn); not at home: steering | Power steering: the wheel gets very heavy. | WHT/BLU supply | - | 32125-SAA-E21 | none found | - | likely |

### Dash

| Id | Fails if cut | Wires | Plugs | Harness | Repair plug and wire size (estimated) | Note | Level |
|---|---|---|---|---|---|---|---|
| control unit; not at home: throttle | The engine computer: the engine may not run. | - | Four plugs on the computer | 32110-PWE-E03 | none found | A bad joint here can change how the car pulls away. Leave it to a garage. | likely |
| x-dash; not at home: airbag | Instruments, radio, heater and switches. The airbag wiring is here too. | - | - | 32117-SAA-E54 | none found | - | likely |
| x-roof | Room lamps. | - | - | 32156-SAA-901 | none found | - | likely |

### Doors

| Id | Fails if cut | Wires | Plugs | Harness | Repair plug and wire size (estimated) | Note | Level |
|---|---|---|---|---|---|---|---|
| x-door-driver (not drawn) | Driver's window. The main switch for all windows. Lock and mirror of this door. | GRN/WHT window supply | - | 32751-SAA-E01 | none found | - | likely |
| x-door-passenger (not drawn) | Window, lock and mirror of this door. | GRN/BLK window supply | - | 32752-SAA-E51 | none found | - | likely |
| x-door-rear-left (not drawn) | Window and lock of this door. | YEL/RED window supply | 10-pin plug at the foot of the centre pillar on the American car | 32753-SAA-E10 | none found | - | likely |
| x-door-rear-right (not drawn) | Window and lock of this door. | YEL/BLU window supply | 10-pin plug at the foot of the centre pillar on the American car | 32753-SAA-E10 | none found | - | likely |

### Cabin floor

| Id | Fails if cut | Wires | Plugs | Harness | Repair plug and wire size (estimated) | Note | Level |
|---|---|---|---|---|---|---|---|
| sill right; not at home: airbag | Rear lamps. Rear wiper and rear screen heater. Fuel pump: the engine stops. Right rear door. Airbag and rear ABS wires run here too. | - | - | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| sill left; not at home: airbag | Boot lamp. Left rear door. Airbag and rear ABS wires run here too. | - | - | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| floor crossing; not at home: airbag | Everything on the left sill. Perhaps the fuel pump. | - | - | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| console plug | Not known. It may be the fuel pump plug. | - | - | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | unknown |
| G501 | Belt buckle switch. Which other earths end here is not known. | BLK earth | Rings under a bolt | 32107-SAA-E24 or 32107-SAA-E25 | No plug. Clean the rings and the bolt. | - | likely |
| G502 | Rear lamps go dim or dead together. Boot lamp and tailgate switch. | BLK earth | Rings under a bolt | 32107-SAA-E24 or 32107-SAA-E25 | No plug. Clean the rings and the bolt. | - | likely |
| seat airbag right; not at home: airbag | The side airbag. The airbag light comes on. | - | 2-pin plug under the seat | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| seat buckle right; not at home: airbag | The seat belt light. | BLU/RED signal; BLK earth | Plug under the seat | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| tensioner right; not at home: airbag | The belt tensioner. The airbag light comes on. | - | Plug at the foot of the centre pillar | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| crash sensor right; not at home: airbag | The side crash sensor. The airbag light comes on. | - | 2-pin plug on the sensor | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| seat airbag left; not at home: airbag | The side airbag. The airbag light comes on. | - | 2-pin plug under the seat | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| seat buckle left; not at home: airbag | The seat belt light. | - | Plug under the seat | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| tensioner left; not at home: airbag | The belt tensioner. The airbag light comes on. | - | Plug at the foot of the centre pillar | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| crash sensor left; not at home: airbag | The side crash sensor. The airbag light comes on. | - | 2-pin plug on the sensor | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |

### Boot

| Id | Fails if cut | Wires | Plugs | Harness | Repair plug and wire size (estimated) | Note | Level |
|---|---|---|---|---|---|---|---|
| rear run right | Rear lamps. Everything in the tailgate. | - | - | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| rear run left | Boot lamp. | - | - | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| rear panel run | Left rear lamp. | - | - | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| rear lamp right | The right rear lamps. | RED/BLK tail; GRN/BLK reversing; BLK earth | Four plugs on the lamp | 32107-SAA-E24 or 32107-SAA-E25 | Stop lamp plug 04321-SH2-305, reversing lamp plug 04321-SJD-306, indicator plug 04321-SM4-409; wires with pins 04320-SJD-A00, 04320-SP0-A00 and 04320-SP0-B00, 0.5 and 1.25 mm2 | - | likely |
| rear lamp left | The left rear lamps. | RED/BLK tail; GRN/BLK reversing; BLK earth | Four plugs on the lamp | 32107-SAA-E24 or 32107-SAA-E25 | Stop lamp plug 04321-SH2-305, reversing lamp plug 04321-SJD-306, indicator plug 04321-SM4-409; wires with pins 04320-SJD-A00, 04320-SP0-A00 and 04320-SP0-B00, 0.5 and 1.25 mm2 | - | likely |
| boot lamp | Boot lamp. | WHT/RED supply; GRN/RED to the switch | 2-pin plug on the lamp | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| tailgate join | Rear wiper. Rear screen heater. Number plate lamps. High brake lamp. Tailgate lock and the boot lamp switch. | - | 10-pin plug on the American car | 32109-SAA-E52 | none found | - | likely |
| tailgate pillar | Rear wiper. Rear screen heater. Number plate lamps. High brake lamp. Tailgate lock and the boot lamp switch. | - | - | 32109-SAA-E52 | none found | - | likely |

### Tailgate

| Id | Fails if cut | Wires | Plugs | Harness | Repair plug and wire size (estimated) | Note | Level |
|---|---|---|---|---|---|---|---|
| tailgate run | Rear wiper. Rear screen heater. Number plate lamps. Tailgate lock and the boot lamp switch. | - | - | 32109-SAA-E52 | none found | - | likely |
| high brake lamp | High brake lamp. | - | 2-pin plug on the lamp | 32109-SAA-E52 | none found | - | likely |
| heater right | The whole rear screen heater. | BLK/ORN supply; which side is an estimate | Flat plug on the glass | 32109-SAA-E52 | none found | - | likely |
| heater left | The whole rear screen heater. | - | Flat plug on the glass | 32109-SAA-E52 | none found | - | likely |
| rear wiper motor | Rear wiper. | - | 4-pin plug on the motor | 32109-SAA-E52 | none found | - | likely |
| number plate lamps | Number plate lamps. | RED/BLK supply; BLK earth | 2-pin plug on each lamp | 32109-SAA-E52 | none found | - | likely |
| tailgate latch | The tailgate no longer unlocks. Boot lamp. The open-tailgate warning. | GRN/RED open switch; BLK on cars with double locking; BLK earth | Plug on the lock | 32109-SAA-E52 | none found | - | likely |
| x-tailgate-sleeve (not drawn) | Several of these fail together or come and go: Rear wiper. Rear screen heater. Number plate lamps. High brake lamp. Tailgate lock and the boot lamp switch. | - | - | 32109-SAA-E52 | No plug here. The rubber sleeve is 32176-SAA-003; the harness is sold whole. | - | likely |

### Under the car

| Id | Fails if cut | Wires | Plugs | Harness | Repair plug and wire size (estimated) | Note | Level |
|---|---|---|---|---|---|---|---|
| C218 | The rear oxygen sensor. The engine light may come on. | WHT/RED signal; PNK sensor earth; BLK/WHT heater; YEL heater supply | 4-pin plug inside the centre console | 32110-PWE-E03 | none found | - | likely |
| wheel sensor right; not at home: abs | ABS stops working. The ABS light comes on. | GRN/YEL and BLU/YEL signal, at the ABS unit | 2-pin plug under the boot trim | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| wheel sensor left; not at home: abs | ABS stops working. The ABS light comes on. | GRY/RED and YEL/RED signal, at the ABS unit | 2-pin plug under the boot trim | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| fuel pump; not at home: fuel | The engine stops. The fuel gauge. | YEL/GRN pump supply; YEL/BLK gauge; BLK earth | 5-pin plug on top of the tank | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |
| x-tank (not drawn); not at home: fuel | Fuel pump and gauge. Rear ABS sensors. | - | - | 32107-SAA-E24 or 32107-SAA-E25 | none found | - | likely |

Honda's list of repair plugs and pigtails is from the American Fit 2007-2008 (drawings SLN4B0720A and SLN4B0730). It covers the headlamp bulb, front indicator, front side lamp, both fan motors, washer pumps, horn, front fog lamp and rear lamps, and nothing else. No such list was found for a UK car. Search results held no Jazz-specific report of rats' damage or of broken tailgate wires, so the finder should not claim that either is common.

## (d) What to buy

| Part | Honda number | Fits | Level | Note |
|---|---|---|---|---|
| Small blade fuse (mini), 7.5 A | 98200-40750 | Cabin box | certain | - |
| Small blade fuse (mini), 10 A | 98200-41000 | Both boxes | certain | - |
| Small blade fuse (mini), 15 A | 98200-41500 | Both boxes | certain | - |
| Small blade fuse (mini), 20 A | 98200-42000 | Both boxes | certain | - |
| Small blade fuse (mini), 30 A | 98200-43000 | Under-bonnet box only | certain | - |
| Block fuse 40 A, bolted | 38212-SM4-003 | Under-bonnet no. 2 (slot by its shape and rating) | likely | - |
| Block fuse 50 A, bolted | 38213-SM4-003 | Under-bonnet no. 3 | likely | - |
| Block fuse 80 A, bolted | 38216-SM4-003 | Under-bonnet no. 1 | likely | - |
| Block fuse 40 A, push-in | 38231-S04-961 | Under-bonnet no. 4, 5 and 6 | likely | - |
| Relay, 4 pins | 39794-S04-003 or 39794-S04-014 | All five in the under-bonnet box | likely | Two makes of the same item in the list. |
| Relay | 39794-SDA-A02 or 39794-SDA-A05 | Cabin box, slots not given | likely | Two makes of the same item in the list. |
| Fuel pump relay | 39794-SDA-004 | Cabin box, slot not given; replaces 39794-SDA-003 | likely | - |
| Engine control relay | 39794-SDA-902 | Cabin box, slot not given; replaces 39794-SDA-901 | likely | - |
| Relay, 5 pins | 39794-S10-003 | Cabin box, slot not given | likely | - |
| Fuse puller | 38235-SX8-003 | Both boxes | certain | - |
| Fuse label for the cabin cover | 38205-SAA-J00 | Fuse cover under the steering wheel | certain | This label would settle which numbering this car has. |
| Fuse cover | 77592-SAA-000ZA | Under the steering wheel | certain | - |
| Cabin fuse box | 38200-SAA-J01 | This car | certain | - |
| Rubber sleeve, tailgate | 32176-SAA-003 | Tailgate wiring at the roof | certain | - |
| Crimp joints 0.5 mm2, pack | 04323-SP0-A01 | Repair wires | likely | American list. |
| Crimp joints 1.25 mm2, pack | 04323-SP0-A11 | Repair wires | likely | American list. |
| Crimp joints 2.0 mm2, pack | 04323-SP0-A21 | Repair wires | likely | American list. |
| Rodent tape | 4019-2317 | Wrap over a repaired harness | likely | Honda's own tape, in a bulletin for another model. |

## (e) Conflicts

| Topic | One side | Other side | Matters for | Tell the owner to check the cover |
|---|---|---|---|---|
| Two numberings of the cabin fuse box | 29 numbers, given for 2004 to 2008 (two sites) | 23 numbers, printed by Honda for the earlier cars | Every cabin fuse except the fuel pump, which is no. 11 on both | yes |
| Under-bonnet 2 | 40 A (Honda manual, sites, parts list) | 60 A (American car) | Not shown | no |
| Under-bonnet 10 | 20 A (Honda manual, sites) | 30 A (American car) | Not shown | no |
| Cabin 7, 8, 20, 22 and 23 on the 29-number cover | Not used, or crossed out on the redrawn cover (FR) | Airbag, daytime lamps, small lights, exhaust sensor (FD, US) | Shown as not known | no |
| Under-bonnet 4 and 5 | 40 A (Honda manual, one site, only 40 A in the parts list) | 50 A (the other site) | Rating | no |
| Under-bonnet 8 | 15 A (Honda manual, one site) | 10 A or 15 A (the other site; 10 A on the American car) | Rating | no |
| Under-bonnet 9 | 10 A (Honda manual, one site) | 30 A or 10 A (the other site; 30 A on the American car) | Rating. 30 A in thin lamp wires is a fire risk. | no |
| Under-bonnet 16 | 15 A (Honda's fuse index, one site) | 10 A (Honda's engine diagram, the other site) | Rating | yes |
| Cabin 3 on the 29-number cover | 7.5 A | 10 A (also on the American car) | Rating | yes |
| Cabin 6 on the 29-number cover | 20 A (fits Honda's parts list) | 30 A (the American car; not in the cabin parts list) | Rating | no |
| Coil fuses on the 29-number cover | No. 2 and no. 24 feed the coils | Which is front and which is rear differs or is not said | Check both | yes |
| Cabin 26 | Radio (site FD and the cover drawing) | Accessory socket (site FR) | Radio or socket dead: check 26 and 27 | yes |
| Mirror heaters | Cabin 19 (one site) | Only the sunroof (the other); Honda feeds them from under-bonnet 7 | Check both | yes |
| Instruments on the older cover | No. 16 (index) | No. 10, 7.5 A (Honda's gauges diagram) | Older cover only | yes |
| Cabin 22 on the older cover | 7.5 A (Honda) | 10 A (one site) | Rating, older cover only | no |

## Fixed warnings

- Fit the rating printed on your fuse cover. Never a bigger one.
- If the fuse in the slot differs from the cover, trust the cover: someone may have changed the fuse.
- A new fuse that blows again means a short circuit. Find the damaged wire first; do not keep fitting fuses.
- Turn the ignition off before you pull a fuse or relay. For work on cables, take the clamp off the minus pole of the battery first.
- Airbag wiring, often in yellow sleeves, can fire an airbag. Do not test, cut or join it.
- ABS, power steering, electronic throttle, immobiliser and fuel tank wiring are not a home repair.
- Before you take the battery off, have the radio code ready.
- Do not drive until at least the brake lamps work.
- Chewed wires: count every damaged wire before you join any, and join colour to colour.

## Pictures of the own car that would settle the rest

1. The fuse cover under the steering wheel, inside and outside: settles the numbering, all 29 rows and no. 3, 16, 2 and 24.
2. The open cabin fuse box, straight on, with the numbers on the fuses readable.
3. The cabin box from the side or back, with the numbers on every relay: gives the places of the main, lock and unlock relays and allows a swap test.
4. The open box under the bonnet and the inside of its lid: no. 8, 9 and 16, and the relay numbers.
5. Handbook pages with the fuse tables.
6. Right rear lamp with the boot trim off, and the ribbed sleeve at the top of the tailgate: plugs, colours and side of the fog lamp.
7. Plugs on the headlamp, fans and horn: shows whether the American repair plugs fit.

## Sources

- **M-index**: Honda workshop manual, Fuse to Components Index (saved page SAA2EK0J54260400000CBAT00). European codes, left- and right-hand drive, 2002-2005 cars with a throttle cable, online May 2006.
- **M-ext**: Same manual, Exterior Lights Circuit Diagram (SAA2EK0J32133100000EAAD01). Gives the stalk's pins separately for the UK car.
- **M-rev**: Same manual, Back-up Lights Circuit Diagram (SAA2EK0J32113100000EAAD01), manual gearbox branch.
- **M-gauge**: Same manual, Gauges Circuit Diagram (SAA2EK0J22100000000EAAD90 and 91). It prints the cabin fuse once as no. 10 and once as no. 16; the index says 16.
- **M-start**: Same manual, Starting System Circuit Diagram (SAA2E00A46500000000EAAD01), manual gearbox branch.
- **M-charge**: Same manual, Charging System Circuit Diagram (SAA2EK0A14100000000EAAD01).
- **M-ign**: Same manual, Ignition System Circuit Diagram, 1.2 and 1.4 (SAA2EL0A26100000000EAAD01), and Ignition Coil Troubleshooting (SAA2EL4A26100034101FAAT00).
- **M-inj**: Same manual, engine management diagrams (SAA2E97A20300000000CAAD23 to 27), cable-throttle car. This car has another engine computer and engine harness.
- **M-ac**: Same manual, A/C System Circuit Diagram without electronic throttle (SAA2EK5G10100000000EAAD01).
- **M-fan**: Same manual, fan circuit troubleshooting (SAA2E00G10110212032FAAT00 and SAA2E00G10110249101FAAT00).
- **M-blow**: Same manual, Blower Motor Circuit Troubleshooting (SAA2EK0G24113614602FAAT00).
- **M-eps**: Same manual, EPS Circuit Diagram (SAA2EK0F18100000000EAAD90).
- **M-abs**: Same manual, ABS unit plug table (SAA2E06D10600000000, CAAT10), as recorded in docs-wiring.md section 11.
- **M-box**: Same manual, Relay Locations, engine compartment (SAA2EK3J54200000000DEAD01) and Under-hood Box Connector Locations (SAA2E00J54226562100DCAD01).
- **M-dashbox**: Same manual, Relay Locations, Dashboard 1, right-hand drive (SAA2EK4J54200000000DEAD04): the older cabin box.
- **M-bay**: Same manual, Engine Compartment Wire Harness Locations, right-hand drive (SAA2E04J54283224503DBAD01 and 02).
- **M-floor**: Same manual, Floor Wire Harness Locations, right-hand drive (SAA2E04J54283227051DBAD01 and 02).
- **M-gate**: Same manual, Tailgate Wire Harness Locations (SAA2E00J54283258851DBAD01); most likely the left-hand drive car.
- **M-eng**: Same manual, Engine Wire Harness Locations, right-hand drive, cable throttle (SAA2E09J54283225021DBAD01).
- **M-cable**: Same manual, starter, battery and earth cables, right-hand drive (SAA2E04J54283256911DBAD01).
- **M-tail**: Same manual, Taillight Replacement and Headlight Replacement (SAA2E00J32173100000KBAT00, SAA2E00J32133100000KBAT00): bulb wattages.
- **M-revsw**: Same manual, Back-Up Light Switch Test (SAA2E01E34100014001FEAT00).
- **M-horn**: Same manual, Horn Test (SAA2E00J24200032431FHAT00).
- **M-parts**: Same manual, part pages for wipers, washers, lamps, switches and airbags, as recorded with page numbers in docs-wiring.md sections 2 to 10.
- **M-inertia**: Same manual, PGM-FI System Component Location Index, right-hand drive (SAA2E97A20326900000DAAD04): the fuel cut-off switch is drawn low under the dash, just left of the centre.
- **P**: Honda parts list for this exact car, 2008 UK 1.4 SE manual (parts_uk.csv; views 85388, 85410, 85408, 85265, 85167, 85384, 85386). Names and numbers, no positions and no quantities.
- **FD**: fusesdiagram.com, 'Honda Jazz/Fit 2001-2008' (saved page). Shows a left- and a right-hand drive picture; names no source.
- **FR**: fuseandrelay.com, 'Jazz / Fit 2001-2007' (https://fuseandrelay.com/honda/jazz-fit-1g.html). 'Sold all over the world'; names no source; no ratings for the cabin box. Shows a redrawn cover with symbols.
- **US**: American Fit 2007-2008 handbook table as copied by startmycar.com and fuse-box.info (https://fuse-box.info/?p=13055). 1.5 engine, left-hand drive: a related car. Counts as one source.
- **CW**: carwiki.de, 'Honda Jazz GD 2002-2008' printout. Left-hand drive sketch, no source; mixes the American ratings in. Not counted as independent. The site refuses automated reading of its page.
- **U-con**: Honda parts drawings, American Fit 2007-2008: Electrical Connector front SLN4B0720A and rear SLN4B0730 (parts_us.csv).
- **B**: Honda service bulletin 07-088, American Fit 2007-2008: https://static.nhtsa.gov/odi/rcl/2007/RCRIT-07V549-1949.pdf
- **U**: Honda parts drawing of the whole car's wiring, American Fit (wire_harness, SLN4B0700A).
- **O-pin**: One owner's partial list of the Bosch computer's pins: https://clubjazz.org/forum/index.php?topic=8695.0
- **T**: Honda rodent tape 4019-2317: https://static.nhtsa.gov/odi/tsbs/2022/MC-10220351-0001.pdf (another model) and https://www.vehicleservicepros.com/tsbs/article/53091142/rodent-hot-sauce-2017-07-17
- **MOD**: The model's own notes in cards.ts; an estimate.

## Refused or not used

- carwiki.de, techinfo.honda.com and honestjohn.co.uk refused automated reading and were left alone. carwiki's printout had arrived in the same round of requests as the refusal; it was read, but no value rests on it.
- manualslib.com: closed; only seen as a search extract.
- The connector drawing is for the 1.5 engine and left-hand drive; its front plugs are likely, not proven, for the UK car.
