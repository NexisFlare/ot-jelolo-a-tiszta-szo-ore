import { useEffect, useMemo, useState } from 'react'
import { playHit, playMiss, playTriumph, setMuted, unlockAudio } from './audio'
import { CASES, shuffleCases } from './cases'
import { Embers } from './Embers'
import { CHAPTERS, MARKERS, MARKER_BY_ID } from './markers'
import { clarityAfter, emptyTally, pointsFor, rankFor } from './score'
import { readBest, readMuted, writeBest, writeMuted, type BestScore } from './storage'
import type { CaseFile, MarkerId, MarkerTally, Mode } from './types'

type Screen = 'intro' | 'chapter' | 'play' | 'summary'

type Run = {
  mode: Mode
  deck: CaseFile[]
  index: number
  score: number
  clarity: number
  streak: number
  bestStreak: number
  correct: number
  tally: MarkerTally
  inspected: string[]
  openClue: string | null
  picked: MarkerId | null
  gained: number
  startedAt: number
  cluesUsed: number
}

function freshRun(mode: Mode): Run {
  return {
    mode,
    deck: mode === 'shuffle' ? shuffleCases(CASES) : CASES,
    index: 0,
    score: 0,
    clarity: 100,
    streak: 0,
    bestStreak: 0,
    correct: 0,
    tally: emptyTally(),
    inspected: [],
    openClue: null,
    picked: null,
    gained: 0,
    startedAt: Date.now(),
    cluesUsed: 0,
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [run, setRun] = useState<Run | null>(null)
  const [legend, setLegend] = useState(false)
  const [muted, setMutedState] = useState(() => readMuted())
  const [best, setBest] = useState<BestScore | null>(() => readBest())
  const [chapter, setChapter] = useState<1 | 2 | 3>(1)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    setMuted(muted)
    writeMuted(muted)
  }, [muted])

  useEffect(() => {
    if (!legend) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLegend(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [legend])

  useEffect(() => {
    if (screen !== 'play' || !run || run.picked || run.mode !== 'shuffle') return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [screen, run])

  const current = run ? run.deck[run.index] : null
  const elapsed = run ? Math.max(0, now - run.startedAt) : 0

  const accuracy = useMemo(() => {
    if (!run) return 0
    return Math.round((run.correct / run.deck.length) * 100)
  }, [run])

  function start(mode: Mode) {
    unlockAudio()
    const next = freshRun(mode)
    setRun(next)
    setNow(Date.now())
    if (mode === 'story') {
      setChapter(1)
      setScreen('chapter')
    } else {
      setScreen('play')
    }
  }

  function beginChapter() {
    unlockAudio()
    setRun((prev) => (prev ? { ...prev, startedAt: Date.now(), inspected: [], openClue: null, picked: null } : prev))
    setNow(Date.now())
    setScreen('play')
  }

  function inspect(id: string) {
    setRun((prev) => {
      if (!prev || prev.picked) return prev
      const inspected = prev.inspected.includes(id) ? prev.inspected : [...prev.inspected, id]
      return { ...prev, inspected, openClue: id }
    })
  }

  function stamp(marker: MarkerId) {
    if (!run || !current || run.picked) return
    unlockAudio()
    const correct = marker === current.answer
    const streak = correct ? run.streak + 1 : 0
    const gained = pointsFor({
      correct,
      streakAfter: streak,
      inspected: run.inspected.length > 0,
      shuffle: run.mode === 'shuffle',
      elapsedMs: Date.now() - run.startedAt,
    })
    const tally = {
      ...run.tally,
      [current.answer]: {
        seen: run.tally[current.answer].seen + 1,
        hit: run.tally[current.answer].hit + (correct ? 1 : 0),
      },
    }
    if (correct) playHit()
    else playMiss()
    if (correct && (streak === 3 || streak === 6 || streak === 9)) playTriumph()
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(correct ? 18 : [12, 30, 12])

    setRun({
      ...run,
      picked: marker,
      gained,
      score: run.score + gained,
      clarity: clarityAfter(run.clarity, correct),
      streak,
      bestStreak: Math.max(run.bestStreak, streak),
      correct: run.correct + (correct ? 1 : 0),
      tally,
      cluesUsed: run.cluesUsed + (run.inspected.length > 0 ? 1 : 0),
    })
  }

  function advance() {
    if (!run || !current) return
    const nextIndex = run.index + 1
    if (nextIndex >= run.deck.length) {
      const finalAccuracy = Math.round((run.correct / run.deck.length) * 100)
      const rank = rankFor(finalAccuracy)
      const saved = writeBest({ score: run.score, accuracy: finalAccuracy, rank })
      setBest(saved)
      playTriumph()
      setScreen('summary')
      return
    }
    const nextCase = run.deck[nextIndex]
    const chapterChanged = run.mode === 'story' && nextCase.chapter !== current.chapter
    setRun({
      ...run,
      index: nextIndex,
      inspected: [],
      openClue: null,
      picked: null,
      gained: 0,
      startedAt: Date.now(),
    })
    setNow(Date.now())
    if (chapterChanged) {
      playTriumph()
      setChapter(nextCase.chapter)
      setScreen('chapter')
    }
  }

  return (
    <div className="shell">
      <Embers />
      <div className="app">
        <header className="topbar">
          <div>
            <p className="eyebrow">Nexis Flare Jelzőtűz</p>
            <h1>Öt Jelölő</h1>
          </div>
          <div className="top-actions">
            <button type="button" className="icon-btn" onClick={() => setLegend(true)} aria-label="Jelölők magyarázata">
              ?
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMutedState((value) => !value)}
              aria-label={muted ? 'Hang bekapcsolása' : 'Hang némítása'}
            >
              {muted ? 'Néma' : 'Hang'}
            </button>
          </div>
        </header>

        {screen === 'intro' && (
          <Intro best={best} onStart={() => start('story')} onShuffle={() => start('shuffle')} />
        )}

        {screen === 'chapter' && (
          <section className="panel chapter">
            <div className="beacon" aria-hidden="true">
              <span />
            </div>
            <p className="eyebrow">{CHAPTERS[chapter].kicker}</p>
            <h2>{CHAPTERS[chapter].title}</h2>
            <p>{CHAPTERS[chapter].text}</p>
            <button type="button" className="cta" onClick={beginChapter}>
              A jelek fogadása
            </button>
          </section>
        )}

        {screen === 'play' && run && current && (
          <Play
            run={run}
            current={current}
            elapsed={elapsed}
            onInspect={inspect}
            onStamp={stamp}
            onAdvance={advance}
          />
        )}

        {screen === 'summary' && run && (
          <Summary
            run={run}
            accuracy={accuracy}
            best={best}
            onReplay={() => start('story')}
            onShuffle={() => start('shuffle')}
            onHome={() => {
              setScreen('intro')
              setRun(null)
            }}
          />
        )}
      </div>

      {legend && <Legend onClose={() => setLegend(false)} />}
    </div>
  )
}

function Intro({
  best,
  onStart,
  onShuffle,
}: {
  best: BestScore | null
  onStart: () => void
  onShuffle: () => void
}) {
  return (
    <section className="panel intro">
      <div className="beacon" aria-hidden="true">
        <span />
      </div>
      <p className="eyebrow">Kova, a Tiszta Szó Őre</p>
      <h2>A Tiszta Szó Őre</h2>
      <p className="lead">
        Ülj a Jelzőtűzhöz. Olvasd el a jelet, koppints a kiemelt nyomokra, aztán pecsételd meg az öt jelölő egyikével.
      </p>
      {best && (
        <p className="best-badge">
          Legjobb: {best.score} pont · {best.rank}
        </p>
      )}
      <ol className="steps">
        <li>Olvasd el a feladót, a csatornát és az üzenetet.</li>
        <li>A kiemelt szavak nyomok. Koppints rájuk.</li>
        <li>Válaszd ki, milyen erős a jel állítása.</li>
      </ol>
      <div className="mini-legend">
        {MARKERS.map((marker) => (
          <div key={marker.id} className={`mini marker-${marker.id}`}>
            <strong>{marker.id}</strong>
            <span>{marker.short}</span>
          </div>
        ))}
      </div>
      <button type="button" className="cta" onClick={onStart}>
        Játék indítása
      </button>
      <button type="button" className="ghost" onClick={onShuffle}>
        Kevert kihívás
      </button>
    </section>
  )
}

function Play({
  run,
  current,
  elapsed,
  onInspect,
  onStamp,
  onAdvance,
}: {
  run: Run
  current: CaseFile
  elapsed: number
  onInspect: (id: string) => void
  onStamp: (marker: MarkerId) => void
  onAdvance: () => void
}) {
  const correct = run.picked === current.answer
  const note = run.openClue ? current.clues[run.openClue] : null
  const seconds = Math.floor(elapsed / 1000)

  return (
    <section className="play">
      <div className="stats">
        <div>
          <span>Fénytisztaság</span>
          <strong>{run.clarity}</strong>
          <div className="meter" aria-hidden="true">
            <i style={{ width: `${run.clarity}%` }} />
          </div>
        </div>
        <div>
          <span>Sorozat</span>
          <strong>{run.streak}</strong>
        </div>
        <div>
          <span>Pont</span>
          <strong>{run.score}</strong>
        </div>
        <div>
          <span>{run.mode === 'shuffle' ? 'Idő' : 'Jel'}</span>
          <strong>{run.mode === 'shuffle' ? `${seconds} mp` : `${run.index + 1}/12`}</strong>
        </div>
      </div>

      <article className={`card ${run.picked ? 'stamped' : ''} ${run.picked ? (correct ? 'is-hit' : 'is-miss') : ''}`}>
        <div className="card-meta">
          <p>{current.sender}</p>
          <span>{current.channel}</span>
        </div>
        <p className="body">
          {current.segments.map((segment, index) =>
            segment.kind === 'text' ? (
              <span key={`${current.id}-t-${index}`}>{segment.text}</span>
            ) : (
              <span
                key={segment.id}
                role="button"
                tabIndex={run.picked ? -1 : 0}
                className={`clue ${run.inspected.includes(segment.id) ? 'seen' : ''} ${run.openClue === segment.id ? 'open' : ''}`}
                onClick={() => {
                  if (!run.picked) onInspect(segment.id)
                }}
                onKeyDown={(event) => {
                  if (run.picked) return
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onInspect(segment.id)
                  }
                }}
              >
                {segment.text}
              </span>
            ),
          )}
        </p>
        {run.picked && (
          <div className={`stamp marker-${run.picked}`} aria-hidden="true">
            {run.picked}
          </div>
        )}
      </article>

      {!run.picked && (
        <div className={`note ${note ? 'show' : ''}`} aria-live="polite">
          {note ? (
            <>
              <p className="eyebrow">Nyom</p>
              <p>{note}</p>
            </>
          ) : (
            <p className="hint">Koppints egy kiemelt szóra. A nyom segít, de a pecsét a tiéd.</p>
          )}
        </div>
      )}

      {run.picked && (
        <div className={`verdict ${correct ? 'hit' : 'miss'}`}>
          <p className="eyebrow">{correct ? 'Talált' : 'Mellé'} · Kova</p>
          <p className="kova">{correct ? current.hit : current.miss}</p>
          {!correct && (
            <p className="answer-line">
              A tiszta pecsét: <strong>{current.answer}</strong> · {MARKER_BY_ID[current.answer].name}
            </p>
          )}
          <p className="gain">{correct ? `+${run.gained} pont` : 'A sorozat megszakadt'}</p>
        </div>
      )}

      <div className="dock">
        {!run.picked ? (
          <div className="markers" role="group" aria-label="Jelölők">
            {MARKERS.map((marker) => (
              <button
                key={marker.id}
                type="button"
                className={`marker marker-${marker.id}`}
                onClick={() => onStamp(marker.id)}
              >
                <strong>{marker.id}</strong>
                <span>{marker.short}</span>
              </button>
            ))}
          </div>
        ) : (
          <button type="button" className="cta" onClick={onAdvance}>
            {run.index + 1 >= run.deck.length ? 'Összegzés' : 'Következő jel'}
          </button>
        )}
      </div>
    </section>
  )
}

function Summary({
  run,
  accuracy,
  best,
  onReplay,
  onShuffle,
  onHome,
}: {
  run: Run
  accuracy: number
  best: BestScore | null
  onReplay: () => void
  onShuffle: () => void
  onHome: () => void
}) {
  const rank = rankFor(accuracy)
  return (
    <section className="panel summary">
      <p className="eyebrow">{run.mode === 'shuffle' ? 'Kevert kihívás' : 'A próba vége'}</p>
      <h2>{rank}</h2>
      <p className="lead">
        {run.correct} / 12 tiszta pecsét · {accuracy}% · {run.score} pont
      </p>
      <div className="summary-grid">
        <div>
          <span>Fénytisztaság</span>
          <strong>{run.clarity}</strong>
        </div>
        <div>
          <span>Leghosszabb sorozat</span>
          <strong>{run.bestStreak}</strong>
        </div>
        <div>
          <span>Nyomokkal olvasott jelek</span>
          <strong>{run.cluesUsed}</strong>
        </div>
        <div>
          <span>Legjobb pont</span>
          <strong>{best?.score ?? run.score}</strong>
        </div>
      </div>
      <ul className="breakdown">
        {MARKERS.map((marker) => {
          const row = run.tally[marker.id]
          return (
            <li key={marker.id} className={`marker-${marker.id}`}>
              <strong>{marker.id}</strong>
              <span>
                {marker.name}: {row.hit}/{row.seen}
              </span>
            </li>
          )
        })}
      </ul>
      <button type="button" className="cta" onClick={onReplay}>
        Újrajátszás
      </button>
      <button type="button" className="ghost" onClick={onShuffle}>
        Kevert kihívás
      </button>
      <button type="button" className="text-btn" onClick={onHome}>
        Vissza a kapuhoz
      </button>
    </section>
  )
}

function Legend({ onClose }: { onClose: () => void }) {
  return (
    <div className="modal-back" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="legend-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <h2 id="legend-title">Az öt jelölő</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Bezárás">
            ×
          </button>
        </div>
        <ul>
          {MARKERS.map((marker) => (
            <li key={marker.id} className={`marker-${marker.id}`}>
              <strong>{marker.id}</strong>
              <div>
                <b>{marker.name}</b>
                <p>{marker.blurb}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
