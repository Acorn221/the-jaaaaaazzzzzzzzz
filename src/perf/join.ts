import { useWanted } from '../ui/rebuild/Entry'
import { useArrived } from './at'
import { whole } from './build'
import { useStage } from './stage'

/* Joins the 3D code to the panels, which are up before it and must not import it. App.tsx loads this before it draws anything. */
const pass = (s: { at: number }) => { if (s.at !== useArrived.getState().at) useArrived.setState({ at: s.at }) }
pass(useStage.getState()); useStage.subscribe(pass)
/** The rebuild mode shows the gearbox close up, so it needs the full shapes; phones otherwise get thinned ones. */
const fine = (s: { on: boolean }) => { if (s.on) { whole.add('gearbox'); whole.add('casing') } }
fine(useWanted.getState()); useWanted.subscribe(fine)
