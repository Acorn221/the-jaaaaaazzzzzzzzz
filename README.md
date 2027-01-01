# Honda Jazz Mk1 (GD, 2008, 1.4 i-DSI) in 3D

**Open it: https://acorn221.github.io/the-jaaaaaazzzzzzzzz/**

![The model on its first screen](docs/jazz.jpg)

A model of the first-generation Jazz, inside and out, for finding parts and seeing how they come off. It runs in the browser, on a phone too, with nothing to install. The car is a UK 1.4 i-DSI SE, five-speed manual, right-hand drive. Much also holds for other first-generation Jazz and Fit cars, but check before you rely on it.

## What you can do with it

- **Find a part.** Type what you call it, or tap it on the car. Its card says where it is, how to reach it, what holds it on, and the part number and torque where a source was found.
- **Something's wrong.** Pick what has stopped working, and it shows the fuse, relay, plug and wiring to check. Leaks, noises and smells are there too.
- **Old rubber and plastic.** More > "Show old rubber and plastic" opens a list for checking over an old car, and part cards then say what ages. Off unless you switch it on.
- **Take a part off.** Step by step, off and back on: battery, lights, door trim, coils, wiper motor and more.
- **Rebuild gearbox.** The five-speed manual, part by part, with the order, counts and torques.
- **Look round.** Under the bonnet, in the cabin, the boot and underneath.

## Moving around

- **Turn:** drag. In the cabin, this looks round from the seat.
- **Zoom:** scroll or pinch, towards what you point at.
- **Move sideways:** drag with the right button, or hold Shift, or use two fingers.
- **Underneath:** pick it under "Look round", or drag down to the floor and then drag again.
- **Slice:** More > "Slice through the car" cuts it lengthways, across or level. Move the slider to go through it.

## Before you pick up a spanner

**Don't work on the gearbox, brakes, steering, airbags or electrics from this model alone.** Anything marked "Estimated" was judged from photos or typical practice. Many torques come from Honda's manual for earlier cars, and some part numbers from its list for the US car. Check both for your own car, with its VIN, before you order or tighten anything.

## Run it yourself

    npm install
    npm run dev      # then open the address it prints
    npm test         # all tests; takes some minutes
    npm run build    # the finished version, in dist

Every push to `main` is tested and published by `.github/workflows/pages.yml`.

## Help wanted

`TODO.md` lists what is next. Photos of a real car settle more than anything else: see "Photograph" there. Cover the number plate and VIN first. If a part is wrong, open an issue and say how you know.

## How accurate is it?

Not 100%. Honda's CAD data is not public, and its workshop manual gives few outside dimensions of the parts. The main figures are listed in `src/data/spec.ts`, and the part cards add others. Each is marked:

- **sourced**: published by Honda, or listed by a parts catalogue
- **derived**: measured from a Honda drawing or photo, or calculated from sourced numbers
- **estimated**: judged from photos or typical practice

The app shows the same list under "Specs and sources". Each part's card also says what its shape, size and position rest on (`src/data/parts.ts`).

### How the shapes were made

- **Body**: traced from the side, front and rear pictures in Honda's UK brochure. The camera position was worked out from the known 2450 mm wheelbase, so perspective could be removed, and the result was scaled to the published length, width and height. A test checks those three. The roofline is within 10 mm of the drawing in the workshop manual. That drawing is not to one scale, so it could not check the nose.
- **Engine**: scaled from the section and end views in Honda's paper, using the valve sizes and head height as rulers. Castings follow the workshop manual's drawings.
- **Gearbox**: gear widths, shaft diameters and assembly order come from Honda's manual for earlier cars. Many part shapes are estimated, so never measure from the model. Torques and limits are not confirmed for 2008: Honda's manual for the car's VIN has the last word. See `research/docs-rebuild.md` and `research/gearbox-audit.md`. Tooth counts are whole numbers that give Honda's ratios.
- **Suspension and engine position**: compared with the body mounting points on Honda's Frame Repair Chart, taking its datum line as the front axle.

### What is still estimated

Valve timing, cylinder offset, bore spacing, flywheel diameter, spring and damper rates, drag, depths in the cabin, the rear door cards, rear brake calipers, airbag shapes, and the outlines of the fuel tank, exhaust and radiator. No published figure was found for these on this car.

The workshop manual describes earlier cars (3830 mm long, rear drums). Where it differs, the 2005 UK brochure is used.

## Sources

- Honda workshop manual: http://www.hondafitjazz.com/manual.html
  (specifications, service limits, exploded views, Frame Repair Chart, driveshaft lengths)
- Honda (UK) Jazz brochure, 2005: https://autocatalogarchive.com/wp-content/uploads/2016/10/Honda-Jazz-2005-UK.pdf
  (power, torque, performance, weight, dimensions, tyres, brakes, body pictures)
- Honda R&D Technical Review vol. 13 no. 2, "Development of a 1.3L 2-Plug Engine for the 2002 Model 'Fit'": https://global.honda/en/technical-review/PDF/013-2/013-2_43e.pdf
  (valves, valve angle, spark timing, torque curve shape, engine sections)
- Con rod length: https://www.athousakis.gr/en/mpiela/connecting-rod-l13a-13210-pwa-000-pwa-for-honda-5.html
- Brake discs: https://www.autodoc.co.uk/car-parts/brake-disc-10132/honda/jazz/jazz-ii-gd/120218-1-4-idsi-ge3-gd1
  (258 mm front from September 2004), https://www.mtecbrakes.com/brake-discs/honda/jazz-02-09 (239 mm before)
- Paint: Sirius Blue Metallic, in Honda's 2005 and 2006 UK brochures (the 2004 one has Ice Blue, B-506M, instead). Code B-528M, the only pale blue on this paint seller's 2008 list: https://carpaintcode.vernicispray.co.uk/2-en-418-2008-honda-jazz-2008.jsp
  No 2007 or 2008 UK brochure was found, so the colour for a 2008 car is inferred from these and from photos.
- Extra photo reference: Wikimedia Commons, "Honda Jazz Facelift front/rear", "Honda Jazz front/rear 20080403"

## Layout

- `src/sim`: engine kinematics, vehicle physics, sound
- `src/geo`: bodyshell surface and panel cutting, gears
- `src/scene`: the 3D parts
- `src/ui`: controls and readouts
- `src/perf`: the finished build, loading and speed
- `research`: notes with their sources. Photos and manuals are linked, not copied

This is a hobby project, not connected with Honda. Honda and Jazz are trademarks of Honda Motor Co.
