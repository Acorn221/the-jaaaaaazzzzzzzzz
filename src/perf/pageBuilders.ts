/** Shapes whose code lives in a component's file, beside materials or canvases, which the building thread cannot load. The production
    build makes them once in Node, like builders.ts; the dev server makes them on the page, as if they were still in a useMemo.
    Prefer builders.ts for new code. Same rules for the result, and the function may not touch the page: the build stops if it does. */
export const PAGE_BUILDERS = {
  panels: async () => (await import('./panels')).few,
  body: async () => (await import('../scene/Body')).buildBody,
  bay: async () => (await import('../scene/bay/Bay')).build,
  exhaust: async () => (await import('../scene/chassis/Exhaust')).build,
  wheel: async () => (await import('../scene/chassis/wheel/Wheel')).wheelShapes,
  corners: async () => (await import('../scene/chassis/corner/Corners')).cornerShapes,
  rack: async () => (await import('../scene/chassis/rack/geo')).buildRack,
  undertray: async () => (await import('../scene/bay/Undertray')).undertrayShapes,
  lamps: async () => { const [{ lampShapes }, { panels }] = await Promise.all([import('../scene/body/lamps'), import('./panels')]); return async () => lampShapes(await panels()) },
  controls: async () => (await import('../scene/interior/controls/Controls')).controlShapes,
  stack: async () => (await import('../scene/interior/centre/Stack')).build,
  cluster: async () => (await import('../scene/interior/centre/Cluster')).build,
  screenPillar: async () => (await import('../scene/interior/ScreenPillar')).screenPillarShapes,
  shell: async () => (await import('../scene/interior/Shell')).build,
  front: async () => { const [m, { stayShapes }, { panels }] = await Promise.all([import('../scene/body/Front'), import('../scene/body/stay'), import('./panels')]); return async () => ({ front: m.frontShapes(await panels()), roof: m.roofShapes(), stay: stayShapes() }) },
  bootParts: async () => { const [{ bootParts }, { panels }] = await Promise.all([import('../scene/body/Boot'), import('./panels')]); return async () => bootParts(await panels()) },
  handles: async () => { const { handleShapes } = await import('../scene/body/Doors'); return () => ({ F: handleShapes('F'), R: handleShapes('R') }) },
  filler: async () => { const [{ fillerShapes }, { panels }] = await Promise.all([import('../scene/body/Filler'), import('./panels')]); return async () => fillerShapes(await panels()) },
  driveshafts: async () => (await import('../scene/gearbox/Driveshafts')).closedShafts,
  chassis: async () => (await import('../scene/Chassis')).chassisShapes,
  underbody: async () => (await import('../scene/chassis/Underbody')).build,
  pipes: async () => (await import('../scene/chassis/Pipes')).build,
  carpets: async () => (await import('../scene/Interior')).carpetShapes,
  doorMirror: async () => (await import('../scene/body/mirrors/geo')).buildMirror,
} satisfies Record<string, () => Promise<() => unknown>>
export type PageBuilderName = keyof typeof PAGE_BUILDERS
