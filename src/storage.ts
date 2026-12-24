const BEST_KEY = 'ot-jelolo-best'
const MUTE_KEY = 'ot-jelolo-mute'

export type BestScore = {
  score: number
  accuracy: number
  rank: string
}

export function readBest(): BestScore | null {
  try {
    const raw = localStorage.getItem(BEST_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as BestScore
    if (typeof parsed.score !== 'number') return null
    return parsed
  } catch {
    return null
  }
}

export function writeBest(next: BestScore): BestScore {
  const current = readBest()
  if (!current || next.score > current.score) {
    localStorage.setItem(BEST_KEY, JSON.stringify(next))
    return next
  }
  return current
}

export function readMuted(): boolean {
  return localStorage.getItem(MUTE_KEY) === '1'
}

export function writeMuted(muted: boolean) {
  localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
}
