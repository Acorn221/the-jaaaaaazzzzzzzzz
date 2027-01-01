import { buildBlowerCase, buildElement, buildFan, buildFanNut, buildIntake, buildMotor, buildRecirc, buildTray as buildFilterTray } from './blower'
import { buildCase, buildEvapDuct, buildMatrixCover, buildResistor, buildSeal } from './casing'
import { buildDucts, buildFeet } from './ducts'
import { buildAcPipes, buildDrain, buildEvaporator, buildSensor, buildTray, buildValve, buildValveCover } from './evaporator'
import { buildCables, buildLevers, buildMix, buildMode } from './flaps'
import { buildHoses } from './hoses'
import { buildMatrix } from './matrix'
import { buildRear } from './rear'
/** Everything of the cabin air system, for the worker. */
export const buildHvac = () => ({
  matrix: buildMatrix(), cover: buildMatrixCover(), casing: buildCase(), seal: buildSeal(), evapDuct: buildEvapDuct(), resistor: buildResistor(),
  evaporator: buildEvaporator(), tray: buildTray(), valve: buildValve(), acPipes: buildAcPipes(), valveCover: buildValveCover(), sensor: buildSensor(), drain: buildDrain(),
  blower: buildBlowerCase(), fan: buildFan(), motor: buildMotor(), element: buildElement(), filterTray: buildFilterTray(), recirc: buildRecirc(), intake: buildIntake(),
  ducts: buildDucts(), feet: buildFeet(), fanNut: buildFanNut(), hoses: buildHoses(), mix: buildMix(), mode: buildMode(), levers: buildLevers(), cables: buildCables(), rear: buildRear(),
})
