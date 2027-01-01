import type { Object3D } from 'three'

/** Hides objects for the length of one render call. It gives back only what it took itself, once, so the visible flag
    otherwise belongs to React: something React hides between two renders stays hidden. */
export class Veil {
  private taken: Object3D[] = []
  drop(list: readonly Object3D[]) { for (const o of list) if (o.visible) { o.visible = false; this.taken.push(o) } }
  lift() { for (const o of this.taken) o.visible = true; this.taken.length = 0 }
}
