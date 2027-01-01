/** Who is asking for the even, lighter working room at the moment. The studio (Stage.tsx) looks here in every frame and fades by itself. */
const asking = new Set<string>()
/** Asks for the working light, or gives it back. Each caller uses its own name, so that one leaving does not switch it off for another. */
export const workLight = (who: string, on: boolean) => { if (on) asking.add(who); else asking.delete(who) }
export const workLightOn = () => asking.size > 0
