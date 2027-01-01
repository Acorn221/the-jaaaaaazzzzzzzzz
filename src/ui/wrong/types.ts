/** One answer page of "Something's wrong". Loaded data only: nothing here comes with the first view. */
export type Urgency = 'stop' | 'soon' | 'watch'
export interface Likely {
  /** id of a card (ui/find/targets.ts), or null for something this model does not show */ id: string | null
  /** Its name, where the card's own name would not be understood, or there is no card */ name?: string
  /** One line: how to tell that it is this one */ how: string
  /** One word for the hurry, if it differs from the page's */ urgent?: Urgency
  /** Where it is, for what has no card */ where?: string
  /** Reported for this shape of car: 2 by a garage, Haynes or a recall, 1 by owners */ known?: 1 | 2
  /** The small part of the research it is: it has a mark and a card of its own */ old?: string
  /** Its place is a guess */ guess?: boolean
}
export interface Problem {
  id: string; title: string
  /** What owners type. Spelling mistakes and word order are taken care of in match.ts. */ ask: string[]
  group: 'electrical' | 'worn'
  /** One or two short sentences */ answer: string
  /** "Do not drive" and the like: first on the page, in red */ stop?: string
  urgent?: Urgency
  /** A source supports the order of the parts */ sourced?: boolean
  parts: Likely[]
  /** Where each statement comes from, for the closed "How we know" */ from?: string[]
  /** Drawn by ui/fault/Panel.tsx in place of the answer page */ panel?: 'fault'
}
