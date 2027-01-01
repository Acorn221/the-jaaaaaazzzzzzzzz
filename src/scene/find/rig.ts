/** The camera as the part finder sees it. CameraRig fills this in.
    THE RULE: the view belongs to the person. Nothing here is called because something was tapped, opened or closed, or because pieces arrived late:
    only for "Take me there", "Go back", a chosen view, a link, a step of a guide, and a search for something that cannot be seen from where one stands. */
export interface Pose { at: [number, number, number]; look: [number, number, number]; fov: number; /** Where the middle of the picture lies, in pixels; left out, it is the middle of what the panels leave free */ off?: [number, number] }
export const rig = {
  /** True once the person has moved the view since the last flight began */ touched: false,
  /** Share of the window that the panels leave free */ free: { w: 1, h: 1 }, aspect: 1.6,
  /** `fresh` starts a movement; without it the one under way gets a new end */
  fly: (_: Pose, _fresh: boolean) => {},
  flying: () => false,
  /** Reads the panels again at once */ measure: () => {},
  snapshot: (): number[] => [],
  offset: (): [number, number] => [0, 0],
  /** Something chosen by name. FindScene looks whether it can be seen from here, and calls `go` only if not. */
  want: null as { id: string; go: () => void } | null,
}
