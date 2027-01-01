import type { BuilderName } from './build'

/** The ready-made shape files, by builder: [file, bytes] in full detail and thinned for phones. Empty in the dev server and in tests,
    where shapes are built as before; the
    production build replaces this module (bake/plugin.mjs). */
export const SHAPES: Partial<Record<BuilderName, { full: [string, number]; small: [string, number] }>> = {}
