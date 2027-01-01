import { create } from 'zustand'

/** Whether anything that casts a shadow has moved, appeared or gone in the last few frames. Pictures that do not depend on the
    camera, such as the contact shadow, need no redrawing while this is false. Always true with batching off. */
export const useMoving = create<{ on: boolean }>(() => ({ on: true }))
