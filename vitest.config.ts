import { defineConfig } from 'vitest/config'
/** Kept apart from vite.config.ts so that changing it does not restart the dev server. Geometry tests build whole mouldings and pass 5 s on a busy machine. */
export default defineConfig({ test: { testTimeout: 60_000, hookTimeout: 60_000 } })
