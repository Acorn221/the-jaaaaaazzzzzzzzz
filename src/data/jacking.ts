/**
 * Where the car may be lifted, car axes in metres (x forward from the middle of the wheelbase, z to the right). People put a jack where this says, so change nothing here without a source.
 * MANUAL: Honda workshop manual, "Lift and Support Points", 2002 to 2008 Jazz, hondafitjazz.com/manual (SAA2E000000000K0041BAAT00): one support point behind each front wheel and ahead of each rear wheel,
 *   the same four for a lift and for safety stands; a floor jack goes under the middle of the front member and under the rear towing eye. US 2008 Fit handbook, page 221: the car's own jack goes at the sill points, tab in the jack's slot.
 * PHOTO, rear: bare sill of a 2008 1.4 Jazz (drive2.ru/l/10544784), two pictures, camera solved on the wheel arch, door striker and sill lines: tab from -0.800 to -0.664 and from -0.797 to -0.672.
 *   NHTSA test 5664 (same body, Sport skirts), photos 28 and 30: cut-out in the skirt from -0.835 to -0.70 or further forward, between the lift arms.
 * PHOTO, front: NHTSA photo 26: cut-out from 0.655 to 0.795. The 2008 sill shows the same tab ending about 80 mm behind the flange's front end, which photo 26 puts at 0.857.
 * Together good to about 20 mm. The manual's small side view puts the points 60 mm (front) and 170 mm (rear) nearer the middle, and its close-up also draws the rear tab well ahead of the sill's end; they are sketches, and three photos of two cars agree against them.
 * Both tabs have two shallow notches in the lower edge, a quarter of the length in from each end. EST: how far the tab hangs below the flange (6 to 8 mm in the photos), its thickness, depth of the notches.
 */
export const SILL_POINTS = { front: 0.72, rear: -0.735, half: 0.0675, z: 0.7125, low: 0.157, top: 0.18, thick: 0.006, notch: { at: 0.033, half: 0.0085, deep: 0.004 } } as const
/** PHOTO 27 and 64 of the same test: welded plate in the middle of the front subframe with a round hole, 18 mm ahead of the line through its two slots. Which spot of the member Honda's drawing means: JUDGED. The rear one is the bottom of the towing eye (Exhaust.tsx). */
export const TROLLEY_POINTS = { front: [1.07, 0.187, 0], rear: [-1.752, 0.278, -0.011] } as const
type V3 = readonly [number, number, number]
/** Dots on the small map of the car, for cards whose thing is in several places. */
export const DOTS: Record<string, V3[]> = {
  jackingPoints: [SILL_POINTS.front, SILL_POINTS.rear].flatMap((x): V3[] => [1, -1].map((s): V3 => [x, SILL_POINTS.low, s * SILL_POINTS.z])),
  trolleyPoints: [TROLLEY_POINTS.front, TROLLEY_POINTS.rear],
}
