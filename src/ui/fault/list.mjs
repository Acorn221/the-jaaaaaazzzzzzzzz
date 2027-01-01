/** Brings research/circuits.json into the page, and makes the short list for the search. Run after the data has changed:  node src/ui/fault/list.mjs */
import { readFileSync, writeFileSync } from 'node:fs'
const at = f => new URL(`../../../${f}`, import.meta.url), d = JSON.parse(readFileSync(at(process.argv[2] ?? 'research/circuits.json'), 'utf8'))
writeFileSync(at('src/data/circuits.json'), JSON.stringify(d))
writeFileSync(at('src/ui/fault/list.json'), JSON.stringify(d.circuits.map(c => ({ id: c.id, name: c.name, group: c.group, words: c.words }))))
