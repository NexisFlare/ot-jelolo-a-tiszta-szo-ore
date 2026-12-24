export type MarkerId = 'na' | 'se' | 'ku' | 'ri' | 'no'

export type Segment =
  | { kind: 'text'; text: string }
  | { kind: 'clue'; id: string; text: string }

export type CaseFile = {
  id: string
  chapter: 1 | 2 | 3
  sender: string
  channel: string
  segments: Segment[]
  clues: Record<string, string>
  answer: MarkerId
  hit: string
  miss: string
}

export type Mode = 'story' | 'shuffle'

export type MarkerTally = Record<MarkerId, { seen: number; hit: number }>
