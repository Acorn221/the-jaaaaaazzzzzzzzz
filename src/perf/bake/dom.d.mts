export function install(): void
export function remove(): void
/** Runs f, during which any use of the page is an error. */
export function watch<T>(f: () => T): Promise<Awaited<T>>
