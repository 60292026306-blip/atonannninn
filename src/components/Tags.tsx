// src/components/Tags.tsx — 種目・レベル・状態のラベル（アイコン＋短い言葉）と情報行
import type { ReactNode } from 'react'
import {
  Ban, CheckCircle2, Dumbbell, Flag, HeartHandshake, Lock, Smile, Sprout, Trophy, UsersRound, type LucideIcon,
} from 'lucide-react'
import type { GenderRule, Level, Status } from '../types'
import { getSport } from '../data/sports'
import { genderRuleLabel, levelLabel, STATUS_LABEL } from '../data/master'

/** 種目の絵文字タイル（カードの左に大きく置く） */
export function SportTile({ sportId, size = 'md' }: { sportId: string; size?: 'md' | 'lg' }) {
  const s = getSport(sportId)
  const box = size === 'lg' ? 'h-16 w-16 text-4xl' : 'h-12 w-12 text-[28px]'
  return (
    <span
      role="img"
      aria-label={s?.name ?? sportId}
      className={`grid shrink-0 place-items-center rounded-2xl bg-chalk ${box}`}
    >
      {s?.emoji ?? '🏃'}
    </span>
  )
}

export function SportTag({ sportId }: { sportId: string }) {
  const s = getSport(sportId)
  return (
    <span className="inline-flex items-center gap-1 text-sm font-bold text-pitch">
      <span aria-hidden>{s?.emoji ?? '🏃'}</span>
      {s?.name ?? sportId}
    </span>
  )
}

export const LEVEL_ICON: Record<Level, LucideIcon> = {
  beginner: Sprout,
  enjoy: Smile,
  experienced: Dumbbell,
  competitive: Trophy,
}

const LEVEL_STYLE: Record<Level, string> = {
  beginner: 'bg-court-soft text-court',
  enjoy: 'bg-chalk text-pitch-soft',
  experienced: 'bg-pitch-soft text-chalk',
  competitive: 'bg-pitch text-ball',
}

export function LevelTag({ level }: { level: Level }) {
  const Icon = LEVEL_ICON[level]
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${LEVEL_STYLE[level]}`}>
      <Icon aria-hidden size={14} strokeWidth={2.4} />
      {levelLabel(level)}
    </span>
  )
}

/** 参加できる人（だれでもの募集には出さない） */
export function GenderTag({ rule, genderlessOk }: { rule: GenderRule; genderlessOk: boolean }) {
  const label = genderRuleLabel(rule, genderlessOk)
  if (!label) return null
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-pitch/30 bg-paper px-2 py-0.5 text-xs font-bold text-pitch">
      <HeartHandshake aria-hidden size={14} strokeWidth={2.4} />
      <span className="sr-only">参加できる人：</span>
      {label}
    </span>
  )
}

export const STATUS_ICON: Record<Status, LucideIcon> = {
  recruiting: UsersRound,
  matched: CheckCircle2,
  full: Lock,
  cancelled: Ban,
  finished: Flag,
}

const STATUS_STYLE: Record<Status, string> = {
  recruiting: 'bg-court text-white',
  matched: 'bg-ball text-pitch',
  full: 'bg-clay text-white',
  cancelled: 'bg-muted text-white',
  finished: 'bg-rule text-pitch-soft',
}

export function StatusTag({ status }: { status: Status }) {
  const Icon = STATUS_ICON[status]
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_STYLE[status]}`}>
      <Icon aria-hidden size={13} strokeWidth={2.6} />
      {STATUS_LABEL[status]}
    </span>
  )
}

/** アイコン＋値の1行。label は読み上げ用 */
export function InfoRow({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <Icon aria-hidden size={16} strokeWidth={2.2} className="shrink-0 text-muted" />
      <span className="sr-only">{label}：</span>
      <span className="min-w-0 truncate">{children}</span>
    </div>
  )
}
