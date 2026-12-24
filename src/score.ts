import type { MarkerTally } from './types'

export function emptyTally(): MarkerTally {
  return {
    na: { seen: 0, hit: 0 },
    se: { seen: 0, hit: 0 },
    ku: { seen: 0, hit: 0 },
    ri: { seen: 0, hit: 0 },
    no: { seen: 0, hit: 0 },
  }
}

export function rankFor(accuracy: number): string {
  if (accuracy >= 90) return 'A Tiszta Szó Mestere'
  if (accuracy >= 60) return 'Jelzőtűz Őre'
  return 'Szikrafigyelő'
}

export function pointsFor(opts: {
  correct: boolean
  streakAfter: number
  inspected: boolean
  shuffle: boolean
  elapsedMs: number
}): number {
  if (!opts.correct) return 0
  const streakBonus = Math.min(100, Math.max(0, opts.streakAfter - 1) * (opts.shuffle ? 40 : 25))
  const clueBonus = opts.inspected ? 20 : 0
  const speedBonus = opts.shuffle && opts.elapsedMs < 20000 ? 15 : 0
  return 100 + streakBonus + clueBonus + speedBonus
}

export function clarityAfter(clarity: number, correct: boolean): number {
  if (correct) return Math.min(100, clarity + 2)
  return Math.max(8, clarity - 12)
}
