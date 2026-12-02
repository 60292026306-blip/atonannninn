// src/components/Tags.tsx — 種目・レベル・状態のラベル
import type { Level, Status } from '../types'
import { getSport } from '../data/sports'
import { levelLabel, STATUS_LABEL } from '../data/master'

export function SportTag({ sportId }: { sportId: string }) {
  const s = getSport(sportId)
  return (
    <span className="inline-flex items-center gap-1 text-sm font-bold text-pitch">
      <span aria-hidden>{s?.emoji ?? '🏃'}</span>
      {s?.name ?? sportId}
    </span>
  )
}

const LEVEL_STYLE: Record<Level, string> = {
  beginner: 'bg-court-soft text-court',
  enjoy: 'bg-chalk text-pitch-soft border border-rule',
  experienced: 'bg-pitch-soft text-chalk',
  competitive: 'bg-pitch text-ball',
}

export function LevelTag({ level }: { level: Level }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${LEVEL_STYLE[level]}`}>
      {levelLabel(level)}
    </span>
  )
}

const STATUS_STYLE: Record<Status, string> = {
  recruiting: 'bg-court text-white',
  matched: 'bg-ball text-pitch',
  full: 'bg-clay text-white',
  cancelled: 'bg-muted text-white',
  finished: 'bg-rule text-pitch-soft',
}

export function StatusTag({ status }: { status: Status }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  )
}
