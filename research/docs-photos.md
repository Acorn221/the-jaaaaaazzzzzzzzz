# Real photos of the hidden parts, Honda Jazz / Fit GD (2001-2008)

For private comparison only. All rights stay with the owners; no page stated a free licence. Faces and number plates are masked. 99 images kept, each looked at. File names are relative to this folder; each site folder has `urls.txt` with the direct image address. Sheets: `sheet1.png` front underside, `sheet2.png` front arch, `sheet3.png` rear, bare front and body, `sheet4.png` boot, doors, dash, engine bay.

None of the photos is of a UK car. "Model" means the code as read on 31 Dec 2026; nothing in the project was changed or rendered.

## What contradicts the model

1. **Exhaust front pipe (strong: 4 photos of one 1.4 i-DSI manual, supported by 2 other cars).** The real pipe goes OVER the subframe and OVER the steering rack, then drops to the catalyst behind them. `chassis/Exhaust.tsx` takes it from y 0.170 at the joint through y 0.164-0.167 at x 1.0-1.1, which is under the subframe (plate about y 0.24) and under the rack (y 0.335).
   - `omec/k_42`: from below, subframe out, the rack crosses between the camera and the pipe.
   - `omec/k_39`: subframe in, the pipe is seen going down behind its upper edge, the catalyst reappears below and behind.
   - `omec/k_43`, `k_41`: the subframe is lowered with the exhaust still on the car.
   - `fitfreak/hx_05` (LHD 1.5): the open pipe end sits behind and above the rack.
   - `nazotoki/jackup_04` (RHD 1.3): nothing crosses under the subframe; the catalyst shell shows behind it.
   - Limit: the rack crossing itself is only seen on LHD cars. On RHD only "not under the subframe" is shown.
2. **Front pipe joint.** `omec/k_42` shows a coil spring at the joint just below the right driveshaft, so it is a sprung joint. The model has a plain slip joint there and its only sprung joint is at the rear.
3. **Frame rail over the steering rod (good: 3 photos, one RHD 1.3).** `nazotoki/tierod_end_change_01`, `_04`, `stabilizer_link_03`: the rail is deep at the subframe's rear mount, and its lower edge rises going forward. Steering boot, rod and anti-roll bar come out below the raised part with visible air above the boot. In `frame/rail.ts` the underside at x 1.07 is about y 0.336 and the rack joint is at y 0.335, so there is no air. The photos give no size for the gap.
4. **Guard strap round the right inner driveshaft boot.** `omec/k_42`, `k_48`; the article calls it the inner joint boot's guard. Not found in a quick text search of the model.
5. **Heat shield.** `omec/k_42`: one large bright pressed shield covers the toe board and the front of the tunnel behind the pipe. Compare with the model's shields.
6. **Rear underside, ribbed plastic cover.** `fitfreak/rsbr_01`: a long ribbed plastic cover runs diagonally from the left rear to the tank's middle, with a hose at its front end. What it covers is not visible. North American car. Compare.

## What agrees with the model
Caliper ahead of the axle; rod end on top of the knuckle arm with its nut below; cranked outer rod end; ring on the right driveshaft; damper weight on the subframe; two-bolt sprung flange before the rear silencer.

## Photos, best first

| Files | Source and owner | Car | Shows | Proves or contradicts |
|---|---|---|---|---|
| `omec/k_42, k_39, k_48, k_43, k_41, k_40, k_37, k_36, k_35, k_33, k_31, k_32, k_47, k_49, k_50, k_53, k_51` | [O Mecânico, clutch](https://omecanico.com.br/ed-280-transmissao-substituicao-de-embreagem-no-honda-fit-de-1-geracao/), (c) Infini Editora, 2017 | Brazil, 1.4 2005/06, i-DSI, **manual**, LHD | Front underside, subframe on and off, rack, pipe, catalyst, driveshafts, gearbox out | Items 1, 2, 4, 5. The steel sump guard in `k_32` is a Brazilian fitting: do not copy it. |
| `nazotoki/tierod_end_change_01, _04, tierod_end_boots_02, stabilizer_link_01, _03, _04, brakepad_front_02, brake_rotor_05, _06, _09, brake_caliper_06` | [fit.nazotoki-k.com](https://fit.nazotoki-k.com/), owner's site, no licence stated | Japan, GD1 1.3 i-DSI, **RHD**, early face; gearbox not stated | Front arch without wheel: rail, rod, boot, bar, link, hose, liner | Item 3. Liner is a side sheet with two clips. The link's lower ball faces outward. |
| `nazotoki/jackup_04, jackup_08, oil_change_02` | same | same | Subframe front from below; rear side with silencer; front undertray | Item 1 on an RHD car |
| `fitfreak/hx_05, hx_06, hx_04, hx_03` | [Fitfreak build thread](https://www.fitfreak.net/forums/fit-photos-videos/59739-9up-gd3-heart-transplant-build-thread.html), forum member | Canada, 1.5 VTEC automatic, LHD | Engine out: rack on subframe seen from the front, empty bay, bulkhead | Item 1. Turbo parts in `hx_03` are not standard. |
| `fitfreak/rsbr_01, rsbr_02` | [Fitfreak, rear bar review](https://www.fitfreak.net/forums/1st-generation-gd-01-08/98528-progress-rear-sway-bar-review-gd3.html), forum member | North America, 1.5 | Rear underside at 4032 px: beam, springs, tank with recesses, silencer inlet, flange, hanger, floor covers | Item 6. The dark round bar and its bright clamps are aftermarket. |
| `omec/a_04, a_06, a_08, a_14` | [O Mecânico, struts](https://omecanico.com.br/troca-do-coxim-batente-e-amortecedor-no-honda-fit-2008-passo-a-passo/), photos Diego Cesilio, 2025 | Brazil, Fit 2008 facelift, LHD | Left front arch at 1280 px with liner | Strut, link and hose layout. The strut is aftermarket. |
| `omec/k_28, k_29, k_30` | as first row | as first row | Arch: puller, link top nut, liner | Detail |
| `omec/r_17, r_18, r_22, r_25, r_26, r_29, r_32, r_35` | [O Mecânico, bearings](https://omecanico.com.br/ed-276-undercar-troca-dos-rolamentos-dianterios-honda-fit-2008/) | Brazil, Fit 2008, LHD | Knuckle off the car from several sides, hub, shaft end | Knuckle shape |
| `fitfreak/hx9_12, hx9_13, hx9_14` | [same build thread, page 9](https://www.fitfreak.net/forums/fit-photos-videos/59739-9up-gd3-heart-transplant-build-thread-9.html) | Canada, 1.5, modified | Bare inner wing, strut tower, rail top, bulkhead | Panel shapes. Welds, tube bar and engine mounts are not standard. |
| `ameblo/m_08, m_16, m_18, m_20, m_24, m_26, m_30` | [Ameblo, mitsu4646](https://ameblo.jp/mitsu4646/entry-12352492376.html) | Japan, GD1 i-DSI, RHD | Bumper, lamp and wing off; hinge pillar, wing bolts | Wing fixings, front beam |
| `nazotoki/trunk_01, trunk_04`; `fitfreak/lem2_02` | nazotoki as above; [Fitfreak, page 2](https://www.fitfreak.net/forums/1st-generation-gd-01-08/103828-new-lemons-banger-project-fixin-codes-liftin-rides-2.html) | Japan GD1; Jazz 2004 1.3 | Bare spare wheel well | Horseshoe shape, straight at the tailgate, ribs up the wall, pressings and bracket in the floor. Compare with `PRESS.well`. |
| `nazotoki/utibari_10, _11`; `qsl/a_10, a_12` | nazotoki; [qsl.net je2egz](https://www.qsl.net/je2egz/gd1-2.html) | Japan GD1 | Rear door with trim off, back of the trim | Inner panel openings and clip places |
| `nazotoki/meter-panel_03, _07` | nazotoki | Japan GD1, RHD | Dials out, tube behind, below the dash | Only part of the dash structure |
| `nazotoki/wiper_cowl_top_08, _10`; `redriven/r54`; `kolesa/m_10, m_12` | nazotoki; [ReDriven](https://redriven.com/reviews/honda/jazz/used-honda-jazz-gd-review/); [Kolesa](https://www.kolesa.ru/article/honda-jazz-i-fit-i-s-probegom-arki-gniyut-bez-lokerov-a-provodka-mozhet-podkinut-problem) | Japan GD1; Australia (i-DSI on the cover); Russia, facelift automatic. All RHD | Engine bays from above | RHD layout |
| `fitfreak/lem_30, lem_31, lem_14` | [Fitfreak, page 1](https://www.fitfreak.net/forums/1st-generation-gd-01-08/103828-new-lemons-banger-project-fixin-codes-liftin-rides.html) | Jazz 2004 1.3 manual, European plate | Gearbox mount and left rail; gearbox from below; underside fisheye | Mount detail. The orange guard is home-made. |
| `omec/k_04, k_10, k_16, k_20, k_26` | as first row | as first row | Bay with battery and airbox off: cables, mount | Manual gearbox top side |
| `fitfreak/clu_01` | [Fitfreak, clutch](https://www.fitfreak.net/forums/1st-generation-gd-01-08/93065-clutch-issues-replacement.html) | North America, 1.5 manual | Clutch and engine rear face, gearbox off | 1.5 engine, not 1.4 |
| `saku/sus_05, sus_08, body_03, body_05, body_08` | [saku-n, rear](http://www5a.biglobe.ne.jp/~saku-n/fit/parts/sus01_f1.htm), [front](http://www5a.biglobe.ne.jp/~saku-n/fit/parts/body_f08.htm) | Japan, Fit GD, engine not stated | Rear corner without wheel; bumper off | Very small, 243 px |
| `kolesa/k08, k15, k18, k20, k24`; `redriven/r33` | as above | Russia; Australia manual | Door trims, tailgate hinges, cabin | Kolesa says the car has no factory rear arch liners |
| `ameblo/a_02, a_09, a_11` | [Ameblo, car-freak](https://ameblo.jp/car-freak/entry-12129150567.html) | Japan, GD1 **CVT** | On a lift; gearbox pan | Do NOT use for the manual gearbox |

## Not found
UK car; right-hand-drive manual rack and pipe from below; whole middle underside in one view (tank, pipes, handbrake cables); subframe or rack beside an object of known size; bare shell (sills, pillars, floor); rear bumper off; tailgate trim off; dash and heater box out; seats and carpet out.

## Links to open by hand
Not used here because the site refuses automated reading, or its images could not be loaded. Titles are from search results, so check the car first.
- drive2.ru: [1.4 clutch, 2005, subframe off](https://www.drive2.ru/l/503522450525389363/); [1.3 gearbox removal, 2002](https://www.drive2.ru/l/1053633/); [1.4 manual engine swap, 2008](https://www.drive2.ru/l/498246169101599167/); [underbody blast and rustproofing, 2003](https://www.drive2.ru/l/663505790413329111/); [sills, 2007](https://www.drive2.ru/l/637497942369899825/); [dash removal, 1.3, 2001](https://www.drive2.ru/l/459764911396885418/); [heater](https://www.drive2.ru/l/9996580/); [suspension](https://www.drive2.ru/l/477274084313399729/)
- [honda-tech, JCrim's GD3 race car](https://honda-tech.com/forums/honda-fit-73/jcrims-honda-gd3-road-racing-fit-inside-pics-2815833/): photos are placeholders
- [Fitfreak, rear bar photos](https://www.fitfreak.net/forums/fit-suspension-brake-modifications/11244-progress-auto-rear-anti-sway-bar-diy-photos-page-5-a-5.html): images on ImageShack
- [autoparts-24, used subframe 50200-SAA-G50](https://www.autoparts-24.com/honda-jazz/front-member/1/)
- Club Jazz: [3168](https://clubjazz.org/forum/index.php?topic=3168.0), [2600](https://clubjazz.org/forum/index.php?topic=2600.0), [10871](https://clubjazz.org/forum/index.php?topic=10871.0), [7614](https://clubjazz.org/forum/index.php?topic=7614.0)
- [YouTube, 2007-08 Fit rear shocks](https://www.youtube.com/watch?v=PtYRKLrpXe4): not watched, no times noted

## Sources problem to know about
A few drive2.ru pages and images were fetched before its robots.txt was read; it bars all bots. The fetching stopped and everything saved from it was deleted.
Rejected as another generation: O Mecânico 2009 Fit pages, J's Racing Fit (dsportmag), Sound Rising floor photos.
