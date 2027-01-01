/**
 * What goes with the Honda numbers. Loaded only with a card, a number search or the service data.
 * A last cell 'e' marks a probable row: it is shown as "Estimated", a tool as "usually". No estimated number or figure for brakes, steering or suspension (a test checks).
 */
/** Honda number, no dashes | other makes' numbers, "Make number", between semicolons | what splits them: chassis number, build month, brake type | source, and what it says about year and engine | e */
export const OTHER_MAKES = `
90304SC2000 | Febi 32479 or 46688; SWAG 85 93 2479 | 19 mm spanner | carparts247 febi-bilstein-168702, febi-bilstein-121806308, swag-121906371, 1.4 iDSI GD1
13810PWA013 | Febest HDS-L13A |  | carparts247 febest-362027, 1.4 iDSI GD1
13011PWAG01 | Goetze 08-445700-00 | 73 mm bore, not oversize | carparts247 goetze-engine-302021, 1.4 iDSI GD1
15400RBAF01 | Bosch F 026 407 077; Mann W 610/6; Mahle OC 617; Febi 184271; Blue Print ADH22114 | M20 x 1.5 thread | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
17220PWA505 | Bosch F 026 400 054; Mann C 1724; Febi 184390; Blue Print ADH22254; Valeo 585221 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
80291SAA506HE | Bosch 1 987 432 115; Denso DCF466P; Mann CU 1835 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
980795614E | Bosch 0 242 235 667 or 0 242 235 913; NGK BKR6E-11 (2756) or BKR6E-11 (6465); Denso K20PR-U11 or K20TT | M14 x 1.25, 19 mm reach, 16 mm spanner | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
30520PWAS01 | NGK U5097 (48292); Febi 108237; Blue Print ADH21488; Valeo 245320; Hella 5DA 358 000-091 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
30521PWAS01 | NGK U5098 (48293); Febi 108235; Blue Print ADH21482C; Hella 5DA 358 057-231 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
38920PWA506 | SNR CA5PK1153; Magneti Marelli 341200005298; Gates 5PK1153; Bosch 1 987 947 928; SKF VKMV 5PK1153; Blue Print AD05R1153; INA FB 5PK1153 | 5 ribs, 1153 to 1155 mm, for a car with air conditioning | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
38942PWA004 | Bosch 1 987 600 067; Gates T36424; SKF VKM 63002; SNR GA374.40; Febi 31480; Blue Print ADH29634 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
45022SAAE51 | Bosch 0 986 494 299; Brembo P 28 024 or P28024N; SKF VKBP 80521 A; TRW GDB1164 | 131 x 55 mm | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008; winparts p419690 (Brembo P 28 024)
45251SAAG50 | Bosch 0 986 479 594; Brembo 09.A357.10; SKF VKBD 80592 V2; TRW DF4825 12,6; ATE 24.0121-0115.1 | 258 x 21 mm, vented, 4 holes. The 262 mm disc is for the next Jazz | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008; winparts p312680 (Blue Print ADH24392, same sizes)
43022SAAE52 | Bosch 0 986 461 131; Brembo P 28 025 or P28025N; SKF VKBP 90381 A; TRW GDB3174 | 89 x 37 mm | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008; winparts p1175498 (Textar 2173801)
42510SR3A11 | Bosch 0 986 479 101; Brembo 08.A920.10; SKF VKBD 90567 S2; TRW DF4191; ATE 24.0109-0111.1 | 239 x 9 mm, least 8 mm, solid | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008; winparts p167382 (Bosch BD1031, same sizes)
44300SAA003 | SKF VKBA 6825; SNR R174.14; Febi 178023; Blue Print ADH28231; FAG 713 6178 40 | 38 x 73 x 40 mm, with the ABS ring | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008; rolling.hu (FAG 713 6178 40)
42200SAAG51 | SKF VKBA 6869; SNR R174.84; Febi 179051; Blue Print ADBP820061; MOOG HO-WB-11749; Dayco KWD1475; FAG 713 6270 90 | 4 studs, with the ABS ring | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008; rolling.hu (FAG 713 6270 90)
51320SAAJ01 | SKF VKDS 843006; KYB KSLF1021; TRW JTS7670; Febi 31570; Blue Print ADH28542; MOOG HO-LS-8968; Schaeffler 818 0654 10 | 320 mm, M10 x 1.25 | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008; rolling.hu (Schaeffler 818 0654 10)
51321SAAJ01 | SKF VKDS 843007; KYB KSLF1022; TRW JTS7648; Febi 31569; Blue Print ADH28541; MOOG HO-LS-8967; Schaeffler 818 0653 10 | 320 mm, M10 x 1.25 | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008; rolling.hu (Schaeffler 818 0653 10)
53010SEL003 | SKF VKDY 823019; KYB KRE1052; TRW JAR7541; Febi 42216; Blue Print ADH28746 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008; rolling.hu (Schaeffler 840 0311 10)
53011SEL003 | SKF VKDY 823018; KYB KRE1053; TRW JAR7542; Febi 42215; Blue Print ADH28745; MOOG HO-AX-12633 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008; rolling.hu (Schaeffler 840 0312 10)
51350SAAE01 | SKF VKDS 823002 B; KYB KSC4982; Febi 32420; Blue Print ADH28697 or ADH28695; Monroe L40545; Schaeffler 821 0045 10 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008; rolling.hu (Schaeffler 821 0045 10)
44018SABN20 | SKF VKJP 1441; Blue Print ADH28168; Spidan 24372; Löbro 304684 | 116 mm long | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
44014SABN21 | SKF VKJA 5645; Febi 185095; Blue Print ADH28950B; Löbro 304683 | 26 outer and 28 inner splines | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
19200PWA003 | Gates WP0313; SKF VKPC 93603; Febi 30570; Blue Print ADH29136; Valeo 506812; Dayco DP328 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
19301PZA305 | Mahle TX 119 82D; Gates TH03382G1; Blue Print ADH29217; Valeo 820933 | Opens at 82 °C | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
19010PWAE01 | Valeo 701210; Van Wezel 25002206 | Core sizes differ by make: measure the old one | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
19045PWA004 | Gates RC134; Blue Print ADH29902 | 1.1 bar | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
36531PWEE01 | Bosch 0 258 006 540; Febi 175917; Blue Print ADBP700043; Hella 6PA 358 103-021 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
36532PWEG01 | Bosch 0 258 006 538; Febi 175922; Blue Print ADBP700045; Delphi ES20637-12B1 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
18160PWAG02 | Walker 20891; Bosal 099-233 or 090-731; Hella 8LE 366 051-731 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
18030SAA010 | Blue Print ADH26001; Walker 22923; Bosal 163-395; Hella 8LD 366 030-511 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
50826SAAE01 | Corteco 49181668 |  | corteco-121882796.html
50810SAA003 | Febi 170221; Blue Print ADBP800017; Corteco 49425726; Herth+Buss J1794006 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
50840SAA003 | Febi 102975; Blue Print ADH280140; Corteco 49386470; Herth+Buss J1794000 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
22200PWA005 | Sachs 3000 951 506 (kit); Blue Print ADH23147 or ADH230107 (kit); Exedy HCD039U; LuK 619 3089 00 (kit) or 319 0192 10 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
22810PLW005 | SKF VKC 3654; Sachs 3151 600 701; Blue Print ADH23311; Valeo 804203; LuK 500 0668 10 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
31100RSH004 | Bosch 0 986 080 570; Walker WAL00326; Hella 8EL 012 429-591 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
38810PWAJ02 | Bosch 1 986 AD1 261; Mahle ACP 1322 000S; NRF 32725; Hella 8FK 366 201-251 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
80110SAA013 | Bosch 1 986 AD2 252; Mahle AC 717 000S; Febi 188559; Valeo 812718 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
80101SFE003 | Bosch 1 986 AD3 160 |  | bosch-121443435.html
46930SAA013 | Brembo E 28 011; Blue Print ADH23614; Exedy SC897; Delphi LL80156 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
46920SAAJ04 | Brembo C 28 007; Blue Print ADH23425 or ADH23437; Valeo 876146 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
04741SAA010 | Febi 106701; Blue Print ADBP580003; Lesjöfors 8135715; Kilen 424015 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
04746SAA010 | Febi 106701; Blue Print ADBP580003; Lesjöfors 8135716; Kilen 424016 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
37500PNB003 | Bosch 0 986 280 783; SNR CKP174.05; Febi 32085; Blue Print ADH27213C or ADH27213; Valeo 254077 |  | carparts247, 1.4 iDSI GD1, 12/2006 to 10/2008
37510PWEG01 | NRF 754111 |  | nrf-122048699.html
76730S2X003 | Bosch H354 | 350 mm | winparts p361957, names the L13A5
31500TF3G13 | Varta A14 (540 126 033) | 40 Ah, 330 A, 187 x 127 x 227 mm, plus on the right, thin posts. Compare size and the side of the plus post with your old one | baterias.com, Jazz II 1.4 iDSI, 2006 to 2008
31200PWAG01 | Valeo 458672; Walker WST00469 |  | winparts p581306, names the L13A5
31200PWAG51 | Valeo 458672; Walker WST00469 |  | winparts p581306, names the L13A5
`
/** Honda number, no dashes | other cars that use it | source | e */
export const ALSO_FITS = `
67050SAAG01ZZ | Same number on a 2005 Jazz 1.2. | b-parts
74810S6A003 | Same number on a 2003 Jazz 1.4. | b-parts
31200PWAG51 | Seen on a 2005 Jazz 1.4 i-DSI and a 2005 1.2, both manual, with this number or 31200-PWA-G01. | b-parts
33101SAAE52 | Lamps up to 12/2004 have another shape. Take one made for driving on the left. | b-parts, TYC at carparts247
33151SAAE52 | Lamps up to 12/2004 have another shape. Take one made for driving on the left. | b-parts, TYC at carparts247
53601SAAE72 | A rack from a left-hand-drive car does not fit. | b-parts
37820PWEG08 | Units from the 1.2 and from older 1.4 cars have other numbers. The immobiliser ties the unit to its keys. | b-parts, docs-ecu.md
`
/** Fixing (id in fixings.ts without number and side), several between commas | spanner or socket, as said: 10 mm | source | e, shown as "usually 10 mm": worked out from the thread, or told by an owner. A wrong socket does not fit, so these may stand on brakes and steering too */
export const TOOL_SIZES = `
tray-screw | Phillips no. 3 or 10 mm socket | HM 9.8 N·m 6x1.0; UKP 85349 lists only this M6 bolt-washer and 90149SAA003 | e
tray-tab | clip remover | UKP 85349, 85260; US08: 4 under the front edge, 2 here and 2 tray-corner | e
tray-corner | clip remover | UKP 85349; could also be 91501S04003 (8 mm hole): measure | e
bumper-top | clip remover | UKP 85349 "clip, bumper face", US quantity 6+2; clips under the bonnet edge: FF 50230 (US GD) | e
bumper-arch | Phillips no. 2 | UKP 84943 (fender view); a screw in each arch: FF 50230 (US GD); Phillips: FF 77262 (US 2007). 9390345480 (5x20, view 85349) fits the same size | e
grille-screw | Phillips no. 2 | UKP 85349; US quantity 2 agrees with 2 marks | e
liner-clip | clip remover | UKP 84943 "clip, inner fender"; US quantity 8, HM 9 with one more; 8 marked | e
liner-screw | Phillips no. 2, stubby | UKP 84943; stubby Phillips: AII 37489 (US Fit 2008)
liner-foot | clip remover or flat screwdriver | HM draws a clip with a centre screw | e
floor-cover | clip remover | HM counts | e
wing-bolt | 10 mm socket | UKP 84943, US quantity 10; 90108S0A003 (6x15) is in the same view, same 10 mm head | e
beam-low,beam-high | 12 mm socket | UKP 85349, the only M8 bolt of the view; US has other numbers | e
fuel-flap | Phillips no. 2 | already entered; UKP 85351 | e
bonnet-lock | 10 mm socket | HM 6x1.0; UKP 85225, US quantity 3 | e
bonnet-seal | clip remover | US 91567SR2013, quantity 9; not in the UK list | e
bonnet-pad | clip remover | UKP 85225 "engine hood insulator", US quantity 7 | e
lamp-bracket,lamp-rear,lamp-under | 10 mm socket | UKP 85384; HM draws 3 bolts and 1 screw a lamp. 10 mm heads: owner on fitfreak (US GD, summary), who counts 4 bolts | e
lamp-beam | 10 mm socket | UKP 85384 | e
lamp-side | Phillips no. 2 | UKP 85384 "tapping, special"; plastic grommet 90682SB0003, now 90682SN7G00 | e
tail-nut | 8 mm socket, long | already entered; UKP 85167, US quantity 6 | e
rear-arch-screw,rear-side-screw | Phillips no. 2 | US bumper view x8 = 8 marks; UK bumper view gives 9390345480 (5x20) and 9390325320 (5x16) instead | e
rear-under | clip remover | UKP 85349 | e
cowl-rear | clip remover | UKP 85225 "cowl top", US parts list 4; US08: 5, and 2 cowl-end = 5 marks | e
cowl-end | clip remover | UKP 85225 "cowl top", US 2 | e
cowl-front | clip remover | UKP 85225 "front cowl", US 3 = 3 marks | e
wiper-nut-driver,wiper-nut-passenger | 14 mm socket | UKP 85175. 76521SAA004 (also 10 mm) is taken for the motor crank | e
wiper-frame | 10 mm socket | UKP 85175, US 2; HM draws 3, 2 marked. The third may be 76506SAA004 (6x14) | e
wiper-motor | 10 mm socket or Phillips no. 3 | UKP 85175, US 2 | e
air-lid | fingers | already entered; US 4, 2 marked | e
battery-clamp-front,battery-clamp-rear | 10 mm socket | UKP 85244, US 2; hook bolt 31513SP0010 | e
battery-lead | 10 mm spanner | UKP 85244, US 2 | e
washer-bolt | 10 mm socket | UKP 85176, the only M6 bolt, US 2 = 2 marks | e
filler-tab | 10 mm socket | UKP 84997, US 2 | e
engine-cover | 10 mm socket | UKP 84959, US 2. A bolt, not a nut. 10 mm: HMB (i-DSI) | e
coil-rear,coil-front | 10 mm socket, extension | already entered; 10 mm: HMB (i-DSI) | e
spark-in,spark-ex | 16 mm thin plug socket, long extension | UKP 84962, NGK BKR6E-11; Denso K20PR-U11 is 980795615E. 16 mm: HMB and plug makers | e
egr-bolt-front,egr-bolt-rear | 12 mm socket | already entered; UKP 84961 | e
cover-f1,cover-f2,cover-f3,cover-r1,cover-r2,cover-r3,cover-end | 10 mm socket | already entered; UKP 84968, US 7 = 7 marks | e
alternator-lock | 12 mm socket | no UK page; US 957010802207 (8x22) | e
alternator-mount | 14 mm socket | no UK page; US 958011004508 (10x45). An owner had 12 mm on a later Fit: take both | e
alternator-cable | 10 mm socket | HM thread; battery off first | e
starter-bolt-10 | 14 mm socket | FF 95672 (US GD3) | e
starter-bolt-12 | 17 mm socket | FF 95672 (US GD3) | e
starter-cable | 12 or 13 mm socket | FF 95672 says 13, another FF thread 12: take both | e
oil-drain | 17 mm socket | already entered; UKP 85270; 17: Autodoc GD 1.4 i-DSI (summary) | e
filter-holder | filter: 65 mm cap wrench | already entered; 65 mm: US 2008 Fit 1.5 filter
pan-front,pan-rear | 10 mm socket | UKP 85270; US 10 + 2 = 12 marks. Which two are long: not told | e
pan-front-m8 | 12 mm socket | already entered | e
dipstick-bolt | 10 mm socket | UKP 85270, 84973 | e
gearbox-joint | 12 mm socket | see gearbox-parts-list.md | e
gearbox-hanger | 12 mm socket | usual for the thread | e
shift-cover | 10 mm socket | usual for the thread | e
gearbox-drain | 3/8 inch square drive | drawing HM 01E34100041701MDAD01 shows the recess; 3/8: FF (US Fit, 2009 and GD) | e
gearbox-filler | 17 mm spanner | one 2013 Fit owner; others say 18 | e
gearbox-mount | 14 mm socket on the nut | UKP 85015 | e
wheel-front,wheel-rear | 19 mm socket | sellers give 19 mm for 90304SA5013 on the Jazz GD 1.4 i-DSI; US list 16 of it; Honda-Tech 3355381 (US Fit 2008) | e
disc-screw | impact driver, Phillips no. 3 (JIS) | already entered; FF 93436 (US 2007 Fit). Two 8x1.25 bolts push the disc off: FF 73069, quoting a manual (2009 Fit) | e
subframe-front | 19 mm socket | already entered; JC Whitney article (US Fit 2007/08) | e
subframe-rear | 19 mm socket | already entered; same article | e
link-top | 14 mm ring, 5 mm Allen key | UKP 85190, US 2; FF 71702 (US 2007 Fit), HM 5 mm. Other makes' links: 15 to 18 mm | e
link-low | 14 mm ring, 5 mm Allen key | UKP 85190, was 90306SB2013; new nut and hex key: HM; tool as link-top | e
tank-strap | 14 mm socket | already entered; UKP 85160 | e
exhaust-joint | 13 mm socket | already entered; AII 37490 (US Fit 2008)
exhaust-front | 13 mm socket | UKP 85243, US 4 for both joints | e
exhaust-mid | 14 mm deep socket | UKP 85243, US 3 = 3 marks; take 17 too | e
door-front-clip,door-rear-clip | forked trim tool | already entered; US 14 + 14 = 28 marks
door-front-grip,door-front-handle,door-rear-grip,door-rear-handle | Phillips no. 2 | UKP 85396, 84924; US 6 front and 4 rear; US08: 3 behind each front grip. 14 marked: the 4 of the inner handles may be another screw. Phillips: Crutchfield (US Fit 2007/08) | e
front-window | 10 mm socket | UKP 85226, US 8 + 6 = 14 marks; which is which: not told | e
rear-window | 10 mm socket | UKP 84950, US 14 = 14 marks | e
front-latch,rear-latch | Phillips no. 3, firm push | UKP 85227, 85228; US 6 + 6 = 12 marks | e
hinge-door-front,hinge-body-front | 12 mm socket | UKP 84949, US 8 + 8 = 16 marks; which half is which: not told. 90102SFA305 (8x18) is a service bolt | e
hinge-door-rear | 12 mm socket | UKP 84952, US 8 bolts + 8 nuts; only 8 places marked | e
strap-front | 12 mm socket | UKP 84949, US 2 = 2 marks | e
glovebox | 8 mm socket or Phillips no. 2 | HM 5x0.8; UKP 85395, US 2; 90133SM4003 (5x16) is in the same view | e
undercover-passenger | trim tool | 2 marked | e
undercover-driver-knob | fingers | HM drawing | e
undercover-driver-clip | trim tool | kind of clip | e
centre-clip | trim tool | UKP 85336; US 7 = 7 marks, Metra 9
centre-bolt | 8 mm socket | UKP 85336, US 2 = 2 marks; 8 mm: Metra (US Fit 2007/08)
heater-cover-screw | Phillips no. 2 | UKP 85372; Phillips: Metra
heater-cover-clip | trim tool | kind of clip | e
fuse-cover | fingers | 2 marked | e
console-rear | Phillips no. 2 | already entered; UKP 85277 | e
console-front | trim tool | already entered; UKP 85277 | e
handle-front,handle-rear | small socket or Phillips screwdriver | US08 5456236; US 90132SCC000 (5x25) x8 = 8 marks; no UK roof view | e
visor | Torx T25 bit | US08 5456233; US 90136S30003 (5x18) x4 = 4 marks | e
ceiling-lamp | Phillips no. 2 | UKP 84879, US 2 = 2 marks | e
map-lamp | Phillips no. 2 or 3 | UKP 84879, US 1 | e
mirror-foot | Phillips no. 2 | US 93600050200A (5x20) x3 = 3 marks | e
lining-rear | trim tool | UKP 85202 "clip, roof"; colour letters may differ | e
pillar-upper,pillar-lower | trim tool | UKP 85215 "pillar garnish"; place not told, US uses 91560SAA003 for most | e
kick,quarter,rear-trim | trim tool | no UK trim view; US mix of 91560SAA003, 91560S84A01, 91560S5BE81 | e
boot-side-screw | Phillips no. 2 | US 90144SP0000 (4x16) x2 + 9391315480 (5x16) x2 = 4 marks | e
tie-down | 10 mm socket | usual for the thread | e
hv-mount | 10 mm socket | UKP 85374: nuts, the marks say bolts | e
hv-blower | 10 mm socket | UKP 85373, the only M6 bolt | e
hv-motor | Phillips no. 2 | UKP 85373, US 3; 90132SR3003 (5x16) also US 3 | e
hv-resistor | Phillips no. 2 | UKP 85373, first in the view, US 2 = 2 marks | e
hv-cover,hv-evap,hv-valve-cover | Phillips no. 2 | UKP 85374; 90127S3N003 is the other 4x16 | e
hv-pipe-clamp | Phillips no. 2 | UKP 85374 | e
hv-hose | pliers | UKP 85181; the other end 19513PE0003, was 91405PK1003 | e
hv-cable-temperature,hv-cable-direction,hv-cable-recirculation | small flat screwdriver | kind of clip | e
hv-rear | trim tool | kind of clip | e
spindle-nut | 32 mm socket | usual for the thread | e
caliper-bolt | 12 mm; hold the pin with a thin 17 or 19 mm spanner | usual for the thread | e
bracket-bolt | 17 mm socket | usual for the thread | e
rear-hub | 14 mm socket | usual for the thread | e
strut-nut | 17 mm socket and spanner | usual for the thread | e
strut-top | 17 mm ring, Allen key in the rod | usual for the thread | e
arm-front | 17 mm socket | usual for the thread | e
ball-joint | 17 mm socket | usual for the thread | e
bar-clamp | 12 mm socket | usual for the thread | e
rack-clamp | 14 mm socket | usual for the thread | e
axle-pivot | 17 mm socket | usual for the thread | e
rear-damper-lower | 14 mm socket | usual for the thread | e
hand-bolt-front,hand-bolt-rear,hand-guide-bolt | 12 mm socket | usual for the thread | e
hand-switch-screw | Phillips no. 2 | usual for the thread | e
hinge-bonnet,bonnet-hinge | 10 mm socket | UKP 85225, US quantity 8 = 8 marks | e
gate-wiper-nut | 10 mm socket | UKP 85042, US 1 | e
gate-wiper-motor | 10 mm socket | UKP 85042, US 3 = 3 marks | e
fan | 10 mm socket | UKP 84996, US 2 + one 934050601604 (6x16) a fan; 10 mm: FF 98562 (US 2007/08). 8 marks: lower feet in doubt | e
reserve-bolt | 10 mm socket | UKP 84997, US 1 = 1 mark | e
throttle-bolt | 12 mm socket | UKP 85264; US 4 of the 8x60. View 85263 also has a 6x50: check | e
rail-nut | 10 mm socket | UKP 85264, studs 92900060250B, US 2 | e
thermostat | 10 mm socket | no UK page; US water pump view: 6x20 and 6x12 | e
pump | 10 mm socket | no UK page; US 957010603508 x5, 6 marked | e
pump-pulley | 10 mm socket | no UK page; US 90013PCX000 x3 = 3 marks | e
lever-bolt | 12 mm socket | no UK page | e
mount-rear,mount-rear-gear | 14 mm socket | UKP 85015, US 3; the other three probably 90167SAA010 (10x25). Same head | e
mount-rear-long | 17 mm socket | UKP 85015, the only long 12 mm bolt, US 1 | e
mount-top-long | 14 mm socket | UKP 85015, the only long 10 mm bolt, US 1 | e
mount-top-short,mount-top-body,mount-front-body,mount-front-gear,mount-front-mid | 14 mm socket | UKP 85015 has eight 10 mm bolts and does not say which goes where | e
mount-right | 14 mm socket | UKP 85015; probably 90163S5A000 (10x20) | e
mount-right-mid | 17 mm socket | UKP 85015, US 1 | e
mount-right-arm | 14 mm socket | UKP 85015, US 4 | e
glass-front,glass-rear | 10 mm socket | UKP 85226, 84950; US 4 + 4 = 8 marks | e
channel-front,channel-rear | 10 mm socket | UKP 85226, 84950; US 2 + 2; the rear view also has nut 9407106080 x2 | e
mirror-nut | 10 mm socket, magnet | US mirror view x6 = 6 marks; no UK mirror view. 10 mm: CJ 13950 (UK 2009, next model) | e
gate-latch | 10 mm socket | UKP 85229 "tailgate lock", US 3 = 3 marks. Could be a Phillips head: take no. 3 | e
gate-strut,strut-body | 10 mm socket | UKP 85229, US 8; 6 marked | e
gate-hinge | 12 mm socket | bolts on the tailgate side. The 4 nuts on the body side (probably 9407108080, UKP 85229, US 4) are not marked: HM drawing 00J18573900000MBAD01, reached from below the roof lining | e
gate-stop | 10 mm socket | UKP 85229, US 2 = 2 marks; 10 mm: owners of US Fits | e
gate-clip | forked trim tool | US lining view x16, with the boot trim; HM and US08: 10 = 10 marks | e
glove-clip | trim tool | UKP 85395 | e
radio-screw | Phillips no. 2 | UKP 85336; Phillips: Metra
cluster-screw | Phillips no. 2 | UKP 85409, US 2; AII 37590 (US Fit 2007): 2 on the meter, 4 on the trim
seat-front-inner,seat-front-outer | 14 mm socket | UKP 85211, 85212: 90135S5A003 US 4 + 90143SR3000 US 4 = 8 marks; which end: not told. 14: FF 45765 (GD1 Jazz) | e
seat-rear-inner,seat-rear-outer | 14 mm socket | as the front bolts: FF 45765 (GD1 Jazz) | e
rear-seat | 14 mm socket | UKP 85050, 84931; 90143SV4003 was replaced by 82298TF0J01 | e
pillar-centre | trim tool | UKP 85215 "pillar garnish"; place not told, US uses 91560SAA003 for most | e
sill-front,sill-rear | trim tool | no UK trim view; US mix of 91560SAA003, 91560S84A01, 91560S5BE81 | e
boot-side-clip | trim tool | US 91560S84A01 x16 for boot and tailgate | e
boot-floor | trim tool | kind of clip | e
column-cover | Phillips no. 2 | usual for the thread | e
column-nut | 12 mm socket | usual for the thread | e
column-bolt | 12 mm socket | usual for the thread | e
joint-bolt-upper,joint-bolt-lower | 12 mm socket | usual for the thread | e
`
/** card | what Honda's 2008 manual for the US car gives where its part differs from this car's | page. Shown under "How we know" only. */
export const US_DIFFERS = `
engineMount | Honda's 2008 US car: rear mount to the subframe 58 to 59 N·m, mount at the timing chain end 59 N·m for the bolts and 54 N·m for the nuts, with different mounts. | US08 557001
catalyst | Honda's 2008 US car: 33 N·m for the rear nuts, with a different catalyst. | US08 661001
gbRollerBolt | Honda's 2008 US car: 12 N·m, a different figure for a bolt of the same size. | US08 5455011
pulley | Honda's 2008 US car: 37 N·m for the crankshaft pulley bolt, then a further 90°, with a different engine. | US08 page 10307
rack | Honda's 2008 US car: 93 N·m for the inner track rods, with different track rods. | US08 5455852 5455848
egr | Honda's 2008 US car: 24 N·m for the bolts, with a different valve. | US08 1017001
`
/** @card, then: first number | thickness of the first, mm | step, mm | how many. The first five digits go up by one for each. From Honda's 2002 to 2005 manual; the same tables are in rebuild.ts (a test compares). The differential's numbers end in A000 as that manual prints them; other lists have A00. */
export const SHIMS = `
@gbShimMain
23931P21000 | 0.60 | 0.03 | 41
@gbShimDiff
41441PL3A000 | 1.00 | 0.10 | 9
41450PL3A000 | 1.05 | 0.10 | 8
`
/** @group, then: what | value | note | cards that show it too, between commas | source | e */
export const SERVICE = `
@Oil and fluids
Engine oil, change with filter | 3.6 litres | | sump,oilFilter | Honda manual L13A1; cararac.com GD 1.4i
Engine oil, dry engine | 4.2 litres | | sump | Honda manual L13A1; cararac.com GD 1.4i
Engine oil, grades | 0W-20, 0W-30, 5W-30 or 10W-40 | | sump | cararac.com GD 1.4i | e
Gearbox oil, manual | 1.5 litres of Honda MTF at a change, 1.6 after an overhaul | Fill until it reaches the edge of the filler hole | gbDrain,gbFiller | Honda manual for 2002 to 2005 cars, MTF Inspection and Replacement and Standards and Service Limits 2, as in rebuild.ts
Coolant, change | 3.6 litres | | coolantTank,radiator | Honda manual; cararac.com GD 1.4i
Coolant, empty system | 4.7 or 5.1 litres: check your manual | | coolantTank,radiator | Honda manual 4.7; cararac.com 5.1
Brake fluid | DOT 4 | | brakeFluid | cararac.com GD 1.4i; castrol.com
Air conditioning gas | R134a, 400 to 450 g | A job for a workshop with the licence for it | compressor | Mahle filling list 2025, Jazz GD 2001 to 2008
Air conditioning oil | ND8, 85 ml | A new compressor may come with another oil: follow its label | compressor | Mahle filling list 2025, same row
Fuel tank | 42 litres | | tank | Honda UK brochure 2005, 1.4 SE; ADAC 11/2004 to 11/2008
@Tyres and wheels
Tyres | 185/55 R15 82V | Compare with the size on your tyre | wheel | puretyre.co.uk Jazz 2008; Honda UK brochure 2005, SE
Tyre pressure, front | 2.2 bar (32 psi) | From puretyre.co.uk and cararac.com: check the door sticker, also for a full load. Cold tyres | wheel | puretyre.co.uk Jazz 2008, 185/55 R15; cararac.com GD
Tyre pressure, rear | 2.1 bar (30 psi) | From puretyre.co.uk and cararac.com: check the door sticker, also for a full load. Cold tyres | wheel | puretyre.co.uk Jazz 2008, 185/55 R15; cararac.com GD
Wheels | 15 x 6J, ET53, 4 x 100, centre hole 56.1 mm | Nut thread M12 x 1.5 | wheel | tirewheelguide.com GD 2007 and 2008; cararac.com GD
@Brake discs
Front disc, thinnest allowed | 19 mm (new: 21 mm) | | brakeF | Bosch, Brembo, SKF, ATE for the 1.4 iDSI; winparts p312680
Rear disc, thinnest allowed | 8 mm (new: 9 mm) | | brakeR | Bosch, Brembo, SKF, ATE for the 1.4 iDSI; winparts p167382
@Plugs
Spark plug gap | 1.1 mm | 8 plugs, all the same | plugIn,plugEx | Denso K20PR-U11, 1.4 iDSI
@Bulbs
Headlamps | H4, 60/55 W | 2 on the car | headlightBulb | Honda UK list
Side lamps | W5W, 5 W | 2 on the car | sidelightBulb | Honda UK list
Front indicators | WY21W, 21 W amber | 2 on the car. Fit the same colour as the old bulb | frontIndicatorBulb | 21 W: Honda UK list; amber wedge: Abakus lamp | e
Tail and brake lamps | W21/5W | 2 on the car | tailLamps | Honda UK list
Rear indicators, reversing and fog lamp | W21W, 21 W | Fit the same colour as the old bulb | tailLamps | Honda UK list, which does not say which lamp | e
Number plate lamps | W5W, 5 W | 2 on the car | plateLamps | Honda UK list
High brake lamp | W21W, 21 W | 1 on the car | tailgate | a GD owner, clubjazz topic 2560 | e
Ceiling lamp | 8 W, 31 mm tube | 1 on the car | ceilingLamp | Honda UK list
Map lamps | W5W, 5 W | 2 on the car | mapLamp | Honda UK list
`
/** Cards that no single number can answer: a group, a place, or what comes only with something bigger. The others say to ask a dealer. */
export const NO_NUMBER = `
mainshaft,countershaft,gearCase | Several parts: open the single parts for their numbers.
cabinTrim | Several parts. Ask a Honda dealer with your VIN.
bayRibbed | No part number found.
frWelds,frWellJoint | Not a part of its own.
absPlug,brakePipeNuts,hvSeal,impactBeam,gbPinion,gbPinionShaft,gbSideGear | Not listed on its own.
`
