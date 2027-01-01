import type { BufferGeometry } from 'three'

/** What a builder may return: geometries, plain data and typed arrays, nested as you like. Nothing that needs the page (no canvas,
    textures, materials or React), and no class instances other than BufferGeometry. */
export type Built = BufferGeometry | number | string | boolean | null | undefined | ArrayBufferView | Built[] | { [k: string]: Built }

/** Shapes that are worked out on another thread. To add one: export a function without arguments from a module that only does
    geometry, add a line here, and read it in the component with `use(built('name'))` inside a <Stage>. */
export const BUILDERS = {
  grille: async () => (await import('../scene/body/Grille')).grille,
  doors: async () => (await import('../scene/body/doors/geo')).buildDoors,
  doorWorks: async () => (await import('../scene/body/doors/geo')).buildDoorWorks,
  doorSeal: async () => (await import('../scene/body/doors/weather')).buildDoorSeal,
  doorSealOpen: async () => (await import('../scene/body/doors/weather')).buildDoorSealOpen,
  jambMarks: async () => (await import('../scene/body/doors/weather')).buildMarks,
  wipers: async () => (await import('../scene/body/wiperShapes')).buildWipers,
  wiperSweep: async () => (await import('../scene/body/wiperShapes')).buildWiperSweep,
  gate: async () => (await import('../scene/body/gate')).gateInside,
  lampMaps: async () => (await import('../scene/body/lamps/maps')).buildLampMaps,
  engineLoom: async () => (await import('../scene/wiring/loomShapes')).buildLoom,
  bodyElectrics: async () => (await import('../scene/wiring/bodyShapes')).buildBodyElectrics,
  floorWires: async () => (await import('../scene/wiring/floorShapes')).buildFloorWires,
  rearWires: async () => (await import('../scene/wiring/rearShapes')).buildRearWires,
  gateWires: async () => (await import('../scene/wiring/rearShapes')).buildGateWires,
  doorWires: async () => (await import('../scene/wiring/doorShapes')).buildDoorWires,
  tankWires: async () => (await import('../scene/wiring/rearShapes')).buildTankWires,
  wiringLines: async () => (await import('../scene/wiring/view/lines')).buildLines,
  console: async () => (await import('../scene/interior/console/geo')).buildConsole,
  handbrake: async () => (await import('../scene/interior/console/brake')).buildBrake,
  bolton: async () => (await import('../scene/engine/bolton/build')).boltons,
  gearbox: async () => (await import('../scene/gearbox/build')).buildGearbox,
  casing: async () => (await import('../scene/gearbox/housing')).buildHousing,
  boot: async () => (await import('../scene/interior/boot/geo')).buildBoot,
  castings: async () => (await import('../scene/engine/castingShapes')).buildCastings,
  engineInternals: async () => (await import('../scene/engine/internalShapes')).buildInternals,
  ancillaries: async () => (await import('../scene/engine/ancillaryShapes')).buildAncillaries,
  srsSensors: async () => (await import('../scene/interior/dash/sensors')).buildSensors,
  absSensors: async () => (await import('../scene/chassis/corner/sensors')).buildSensors,
  dash: async () => (await import('../scene/interior/dash/build')).buildDash,
  dashPanel: async () => (await import('../scene/interior/dash/surround')).buildSurround,
  glovebox: async () => (await import('../scene/interior/dash/glovebox')).buildGlovebox,
  roof: async () => (await import('../scene/interior/roof/build')).buildRoof,
  seats: async () => (await import('../scene/interior/seats/build')).buildSeats,
  cargoCover: async () => (await import('../scene/interior/seats/cover')).buildCover,
  lower: async () => (await import('../scene/frame/lower')).buildLower,
  nose: async () => (await import('../scene/bay/nose')).buildNose,
  aircon: async () => (await import('../scene/bay/aircon')).buildAircon,
  frame: async () => (await import('../scene/frame/geo')).build,
  hvac: async () => (await import('../scene/hvac/build')).buildHvac,
  bootWell: async () => (await import('../scene/missing/build')).buildBootWell,
  missingSmall: async () => (await import('../scene/missing/build')).buildMissingSmall,
  missingBay: async () => (await import('../scene/missing/build')).buildMissingBay,
} satisfies Record<string, () => Promise<() => unknown>>
export type BuilderName = keyof typeof BUILDERS
