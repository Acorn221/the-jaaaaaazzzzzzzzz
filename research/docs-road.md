# Road behaviour: Honda Jazz Mk1 1.4 i-DSI 5-speed manual (GD1), measured data against the simulation

Research only; no project file was changed. "Sim" is `/home/acorn221/projects/experiments/engine_model/src/sim/vehicle.ts` as it stands today (limiter 6200), run headless in a scratch copy: 1116 kg with driver, full throttle, automatic shifts.
In-gear times start from a steady roll. Raw output: `sim-now2.txt`. All cars are the 1.4 i-DSI manual unless marked **[other car]**.

**Levels:** HONDA = Honda document. MEASURED = magazine or laboratory. OWNER = owner measurement. INFERRED = my calculation or photo reading.

## Sources

| Key | Car tested | URL |
|---|---|---|
| AR | Automobil Revue 17/2002 (Swiss), 1.4i ES, 185/55 R15 winter tyres, 8 °C, 2 aboard for braking | Original https://automobilrevue.ch/images/Honda-Jubil%C3%A4um/Honda-Jazz-2002-1.pdf (now 404); read at http://web.archive.org/web/20251205201929/https://automobilrevue.ch/images/Honda-Jubil%C3%A4um/Honda-Jazz-2002-1.pdf |
| ADAC02 | ADAC Feb 2002 (Germany), 1.4i ES, 185/55 R15, rear drums | https://assets.adac.de/image/upload/Autodatenbank/Autotest/AT3398_Honda_Jazz_1_4i_ES/Honda_Jazz_1_4i_ES.pdf |
| ADAC07 | ADAC Aug 2007 (Germany), facelift 1.4 Sport ES, 185/55 R15, rear discs. **Closest to our car** | https://assets.adac.de/image/upload/Autodatenbank/Autotest/AT2068_Honda_Jazz_14_Sport_ES/Honda_Jazz_14_Sport_ES.pdf |
| AM02 | Avto magazin 2002 (Slovenia), 1.4i DSi LS, 175/65 R14 | https://avto-magazin.metropolitan.si/avtomobilski-testi/honda-jazz-14i-dsi-ls/ |
| AM05W | Avto magazin Mar 2005, facelift 1.4 LS, 175 mm 14 in winter tyres, 4 °C | https://avto-magazin.metropolitan.si/avtomobilski-testi/honda-jazz-14-ls/ |
| AM05S | Avto magazin Jul 2005, 1.4 i-DSi Sport, 185/55 R15 | https://avto-magazin.metropolitan.si/avtomobilski-testi/honda-jazz-14-i-dsi-sport/ |
| CAR | CAR Magazine (South Africa), 1.4 DSi manual; wheels not noted | https://www.carmag.co.za/car-reviews/road-tests/honda-jazz-14-dsi/ |
| ACZ | auto.cz 2002 (Czech), 1.4 LS, 175/65 R14 | https://www.auto.cz/test-honda-jazz-1-4-osudova-pritazlivost-232 |
| SIOL | siol.net Feb 2008 (Slovenia), 1.4 i-DSI manual | https://siol.net/avtomoto/testi/honda-jazz-14-i-dsi-11539 |
| AAT | Alles Auto (Austria), 1.4 ES | https://www.allesauto.at/honda-jazz-14-es/ |
| CUT | Honda workshop manual, fuel supply description | http://www.hondafitjazz.com/manual/A00/HTML/97/SAA2E97A20300000000CAAT10.HTML |
| WSM | Honda workshop manual, specification tables | local copy `/tmp/claude-1000/s/755234418129/scratchpad/docs-engine/manual_all.txt` |
| BRO | Honda UK brochure 2005 (and its side photo) | local `/tmp/claude-1000/s/755234418129/scratchpad/refs/img/` |
| EPA | US 2007 Fit 1.5 manual **[other car]**, road-load coefficients | https://www.epa.gov/sites/default/files/2016-07/07tstcar.csv |
| NHTSA | US 2007 Fit Sport 1.5 automatic, 195/55 R15 **[other car]**, crash tests 5664 and 5669 | local `/tmp/claude-1000/s/755234418129/scratchpad/docs-body/nhtsa/t5664/r.txt` and `t5669/r.txt` |
| AW | Autoweek, US 2007 Fit 1.5 manual, 175/65 R14 **[other car]**, copy on a forum | https://www.honda-acura.net/forums/fit/228132-honda-fit-info-3.html |
| FF | fitfreak.net owners, OBD readings, mostly US 1.5 **[other car]** | https://www.fitfreak.net/forums/1st-generation-gd-01-08/103575-operating-temperature.html ; https://www.fitfreak.net/forums/1st-generation-gd-01-08/108525-coolant-light-staying-blue.html ; https://www.fitfreak.net/forums/1st-generation-gd-01-08/105188-engine-cooling-fan-operation.html ; https://www.fitfreak.net/forums/1st-generation-gd-01-08/108061-operational-coolant-temp-79-80c-too-low.html ; https://www.fitfreak.net/forums/general-fit-talk/13541-how-long-till-fully-warmed.html |
| CJ | clubjazz.org owners, GD (engine often not stated) | https://clubjazz.org/forum/index.php?topic=2678.0 ; https://clubjazz.org/forum/index.php?topic=6401.15 |

## 1. Findings against the simulation

### Acceleration and speed
| Figure | Measured | Source, level | Sim now | Difference | Change |
|---|---|---|---|---|---|
| 0-40 km/h | 3.0 s | AR, MEASURED (one source) | 3.8 (3.5 with 1st already selected) | 0.5-0.8 slow | Pre-select 1st and launch from held revs. Scratch test: clutch dropped at 3000 rpm gives 3.2 s, at 4000 gives 3.1 s. Changing only the `bite` formula did nothing. |
| 0-100 km/h | 12.7 AM02, 13.4 AR, 13.5 AM05S, 13.67 CAR, 13.8 AM05W; mean 13.4 | MEASURED, five cars | 13.9 | 0.5 slow | Same launch change gives **13.3 s**. Honda's 2005 UK brochure also says 13.3 s for 0-62 mph. |
| 0-60 / 80 / 120 / 140 km/h | 5.5 / 8.6 / 19.7 / 31.1 | AR | 6.3 / 9.4 / 19.5 / 29.0 | slow low down, quick high up | As above, plus road load below |
| 402 m | 18.8 @120, 18.9 @118 km/h | AM05W, AM05S | 19.6 @120 | 0.7 slow | Launch change gives 18.9-19.0 |
| 1000 m | 34.0 @150, 34.6 @148, 34.9 @149 | AM02, AM05W, AM05S | 35.3 @149 | 0.4-1.3 slow | Launch change gives 34.8 @149 |
| 3rd, 40-60/80/100/120 km/h | 4.4 / 8.9 / 13.9 / 20.1 | AR | 4.1 / 8.3 / 12.9 / 18.5 | 7-8% quick | Mostly load: at 1190 kg (two aboard, INFERRED) sim gives 4.4 / 8.8 / 13.8 / 19.8. No torque change needed for this. |
| 4th, 80-100/120/140 | 6.6 / 15.3 / 26.4 | AR | 6.1 / 13.4 / 22.8 | 8-14% quick | Partly load; see torque note |
| 4th, 60-100 | 13.7 ADAC02; 11.6 AAT | MEASURED, conflict | 11.8 | inside the range | none |
| 4th, 50-90 | 11.8 AM02, 13.3 AM05W, 14.4 AM05S | MEASURED | 11.4 | 3-21% quick | see torque note |
| 5th, 80-120 | 18.7 AM02, 21.0 AR, 21.9 AM05S, 23.9 AM05W | MEASURED | 17.4 | 7-27% quick | see torque note |
| Top speed | 165 AM05S, 167 AM05W, 173 AM02, 173 CAR; works 170-171 | MEASURED / HONDA | 172.9 | +2 to the works figure | fine; 5th gear, as measured |

**Torque note (INFERRED).** At 1190 kg with torque ×0.95 the sim gives 4th 80-120 in 15.1 s and 5th 80-120 in 19.8 s, close to AR, but 0-100 falls to 14.7 s. So a lower torque curve and the measured 0-100 cannot both be met by one scale factor. Do not scale the curve. A test-load option (+75 kg) is the honest fix. Auto Bild measured 79 PS instead of 83 on a CVT car **[other car]**: https://www.autobild.de/artikel/100.000-km-dauertest-honda-jazz-1.4-54487.html

### Revs, limiter, idle
| Figure | Measured | Source, level | Sim now | Difference | Change |
|---|---|---|---|---|---|
| Fuel cut | **6200 rpm** | CUT, HONDA | 6200 (cycles 6121-6207) | none | Keep. Two magazines say 6400 (AM05W, ACZ), probably read off the dial. |
| Feel of the cut | "imperceptible" | AM05W | sound gain drops hard to 0.12 | too harsh | Raise the limiter gain floor in `audio.ts` to about 0.5 (value is judgement) |
| Idle | 650 ±50 rpm | WSM, HONDA | settles at 703 | +53, just outside | `vehicle.ts` idle feed `0.1 + err*0.0011` to `0.043 + …`; tested, settles at 650 |
| Revs in 5th at 130 km/h | "about 4000" | SIOL, dial reading | 3904 | -100 | Rolling radius, next row |
| Rolling circumference, 14 in | 1.76 m; 31.9 km/h per 1000 rpm in 5th | AM02 | 15 in: 1.836 m; 33.3 | sim about 3-4% long | Use a separate **rolling radius 0.284 m** for speed and revs (INFERRED for the 15 in tyre). Gives 4017 rpm at 130 km/h and 3482 at 70 mph. Keep `CAR.tyreR` 0.29225 for the tyre's shape. |

### Road load, brakes, grip
| Figure | Measured | Source, level | Sim now | Difference | Change |
|---|---|---|---|---|---|
| Road load at 50/90/120/130 km/h | 219/419/632/715 N; second entry 225/427/646/731 | EPA **[other car]** | 215/401/611/695 | sim 2-6% low | Optional: force = 0.00874·m·g + 3.03·v + 0.6·0.644·v². The EPA figure includes some driveline drag, so do not also lower the 0.93 efficiency. |
| 100-0 km/h | 41 ADAC07, 41.5 AM05S, 41.6 ADAC02; 43.9 AM02 (14 in); 48 AR and 49.5 AM05W on winter tyres | MEASURED | 44.5 m | 3 m long | Brake factor 0.95 to **1.03**; tested, gives 41.2 m |
| 130-0 km/h | 74.9 m | AM02 (14 in) | 73.7 | -1 | becomes 68.3 with 1.03 |
| 100-0 time | 3.18 s | CAR | 3.15 s | none | |
| Lateral grip | 0.74 g | AW **[other car]**, 14 in all-season tyres | 0.80 g | +0.06 | Keep; ours has wider 15 in tyres. A search extract gives 0.77-0.79 g for the US Sport (Edmunds, page not opened). |
| Body roll | "small" ADAC07; "leans" ACZ; "some initial roll" CAR | opinions | 4.8°/g | no number exists | keep, labelled tuned |

### Steering and turning
| Figure | Measured | Source, level | Sim now | Change |
|---|---|---|---|---|
| Lock to lock | 3½ AR, 3.5 CAR, 3.7 SIOL, 3.8 AM02 | MEASURED, four sources | 2.90 | Conflict: Honda's table says 2.83 turns and 14.49:1. The table is for an earlier car; whether it covers European steering is unknown. Matching the tests would need about 17.5-18.5:1 (INFERRED). Settle before changing. |
| Turning circle, walls | 10.2 AR; 10.7 left / 10.45 right ADAC | MEASURED | about 6.7 m diameter at the rear-axle centre line (no body, no slip) | Not like for like. Compare the outer front corner before changing `maxSteer`; Honda gives 38° inner / 34° outer on 15 in wheels and the sim's 36° is their mean. |

### Temperature, fuel, dials
| Figure | Measured | Source, level | Sim now | Difference | Change |
|---|---|---|---|---|---|
| Fan on / off | on 91-95 °C; off 3-8 °C below that | WSM, HONDA | 93 / 87.5 | none | keep |
| Thermostat | opens 80-84 °C, fully open 95 | WSM, HONDA | 82 / 95 | none | keep |
| Cruise coolant temperature | 80-82 °C typical; one 84, one 77 | FF, OWNER **[other car]** | 87 | +5 | More airflow cooling: raise 2.4 in `air` (needs tuning) |
| Warm-up | cold lamp out at 54-56 °C after 1-2 min driving; "fully warm" up to about 20 min | FF, OWNER **[other car]** | 60 °C in 61 s and 80 °C in 92 s **at idle** | idle warm-up looks far too quick | Lower the idle heat term 0.6 (0.15 would give about 5 min to 80 °C, calculated, not run). No measured idle log found. |
| Cold lamp off | 54-56 °C | FF **[other car]** | 50 °C | -5 | `Cluster.tsx` threshold to 55 |
| Low-fuel lamp | about 7-8 l left; handbook "around 8" as quoted by an owner | CJ, OWNER | 5.5 l (0.13) | 2.5 l late | `Cluster.tsx` 0.13 to **0.19** |
| Speedometer | shows 30/50/80/120 at true 29/48/77/116 | AR, MEASURED | needle shows true speed | reads 3-4% low against the real dial | Needle = true × 1.035; keep any digital read-out true |
| Consumption | overall 6.7 AR, 6.7 ADAC02, 6.6 ADAC07; calm motorway 6.1 AR; ADAC motorway 7.8-8.3 l/100 km | MEASURED | steady 90/120/130: 5.7 / 8.05 / 9.0 | probably high at steady speed | No steady-speed test found, so no value suggested |

### Sound
| Figure | Measured | Source | Use |
|---|---|---|---|
| Cabin, 5th gear | 63 at 90 and 68 at 130 (AM02); 66 at 80 and 71 at 120 (AR); 69-70 at 130 (ADAC) dB(A) | MEASURED | Between 50 and 130 km/h the total should rise only about 10-13 dB |
| Cabin, 50 km/h | 56 ADAC02, 58 AM02, 61 AR | MEASURED, conflict | same level in 3rd, 4th and 5th (AM02): at 50 the engine does not dominate |
| Effect of revs | 90 km/h: 3rd/4th/5th = 68/64/63; 130 km/h: 71/69/68 dB(A) | AM02 | engine must add about 5 dB in 3rd at 90, about 3 dB at 130 |
| Standing, engine running | 43 dB(A) | AR | idle about 25 dB under motorway noise |
| Character | quiet to 4000 rpm, then louder (ACZ); droning from about 4500 rpm, little vibration (ADAC07) | opinions | steepen level against revs above 4000-4500 |

I read `audio.ts` but did not measure its output, so there is no "sim now" level. The firing note (2nd engine order) is right for a four-cylinder. Every amplitude, resonance and noise gain in the file is tuned by ear.

Recordings, **not listened to** (only titles checked): https://www.youtube.com/watch?v=slWiX1MZEeE (2005 1.4 SE Sport), https://www.youtube.com/watch?v=-bod1JAeqqw (2008 1.4 Sport walk-round), https://www.youtube.com/watch?v=PXR5BHqdyvg (2007 SE), https://www.youtube.com/watch?v=Sh9VBBdWSp4 (2007 SE), https://www.youtube.com/watch?v=N2GExYh-8OE (2006 Sport). Gearboxes not confirmed.

### Stance
| Figure | Measured | Source, level | Model now | Difference | Change |
|---|---|---|---|---|---|
| Front arch opening above hub | 361 mm | BRO side photo, scaled on the 2450 mm wheelbase, INFERRED, about ±5 mm | 383 mm | **+22 mm** | see below |
| Rear arch opening above hub | 338 mm | same | 363 mm | **+25 mm** | see below |
| Front arch above road | about 635-640 mm | NHTSA less 5 mm for the smaller tyre, INFERRED **[other car]** | 658 mm | about +20 | agrees with the photo (361 + 275 = 636) |
| Rear arch above road | 632 mm (same method); photo gives about 615 | conflict | 638 mm | +6 or +23 | |
| Front minus rear | photo +23; two UK SE photos +14 to +17; NHTSA -1 to +7 | conflict | +20 mm | matches the UK photos | **do not tilt the body** |

The model's opening matches the *outer* edge of the arch lip in the Honda photo; the real opening sits about 22 mm further in. So this looks like an arch-shape error, not a ride-height error. Suggested in `src/geo/body.ts`: `ARCHES` from `[1.226, 0.312, 0.353], [-1.221, 0.3, 0.345]` to about `[1.226, 0.303, 0.340], [-1.221, 0.288, 0.332]`. Top edges and widths were read off one photo, so overlay it before applying. `DROP` and `LOADED_R` need no change on this evidence.

| Weight and springs | Measured | Source | Model now | Note |
|---|---|---|---|---|
| Kerb weight | 1029 AM02, 1030 AR, 1065 ADAC02, 1080 ADAC07 kg; brochure 1041 | MEASURED / HONDA | 1041 | keep |
| Front/rear split | 61/39 AR; 63.5/36.5 NHTSA **[other car]** | MEASURED | rear 170 kg per wheel on the spring | plausible: 1041 × 0.39 / 2 = 203 kg at the tyre, less unsprung mass |
| Wheel rate | front about 23-25, rear about 17-18 N/mm | INFERRED from NHTSA loading, includes tyre and friction | rear spring 59 N/mm in `kin.ts` | Spring rate and wheel rate differ by the lever ratio; check that ratio. Honda's rate not found. |

## 2. Tuned or guessed constants in the simulation

- **`vehicle.ts`, engine and clutch:** engine inertia 0.13; clutch 185 N·m, slip stiffness 26, bite from 850 rpm over 900 × 0.8; shift time 0.34 s; automatic shift points; starter 270 rpm; idle controller; cold idle +250 below 60 °C; fuel efficiency 0.33.
- **`vehicle.ts`, chassis:** driveline efficiency 0.93; rotating mass 1.06; traction 0.55 g; brakes 0.95 g; handbrake 0.35 g; lateral grip 0.8 g; steering fade 0.11; all pitch, roll and heave springs and dampers.
- **`vehicle.ts`, cooling:** every heat and airflow term. Fan and thermostat temperatures are Honda's.
- **`spec.ts`:** drag area 0.72, rolling resistance 0.012, driver 75 kg, the torque curve's shape between and above the two published points.
- **`ride.ts`:** `DROP`, `LOADED_R` (photo), `CHART_BASE` (estimate). **`kin.ts`:** rear spring rate and load.
- **`Cluster.tsx`:** low-fuel, cold and hot lamp thresholds, starting fuel. **`audio.ts`:** everything except the firing order.

## 3. Conflicts

- 0-62 mph from Honda: 12.0, 12.3, 12.9 and 13.3 s depending on year and document. Tests average 13.4.
- Fuel cut: Honda 6200, two magazines 6400.
- Steering turns: Honda 2.83, four tests 3.5-3.8.
- Turning circle: 9.4 and 9.8 m (maker, kerb) against 10.2-10.7 m (measured, walls or body).
- Ground clearance: 140 mm (ADAC data, AM) against 150 mm (AR data, Honda Japan).
- Noise at 50 km/h: 56, 58 and 61 dB(A). 4th gear 60-100: 13.7 against 11.6 s. 5th gear 80-120: 18.7 to 23.9 s.
- Rear arch height and body rake: UK photos against US measurements. The US report does not state the measuring point.
- Fuel left at the lamp: owners' fills suggest 7-9 l, but one GD1 owner reports getting 42 l in soon after the lamp lit.

## 4. Not found

- A Honda drag coefficient or frontal area; a coast-down of the 1.4; a dynamometer curve of a manual 1.4.
- Measured figures from UK magazines, or from Spanish, French or Italian ones.
- Real gear-change time; roll in degrees; lateral grip of the UK car.
- Honda spring and damper rates; UK arch heights measured with a tape.
- A sound spectrum or order analysis; I heard no recording.
- Steady-speed consumption; an idle warm-up log; the GD handbook page for the fuel lamp; an owner GPS speedometer check.
- Refused or unreachable, not bypassed: fleetnews.co.uk, automobile-catalog.com, autogids, edmunds.com, briskoda.net (403); auto-data.net; en.avtotachki.com.
