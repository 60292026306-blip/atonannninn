// src/lib/status.ts — 状態判定（仕様書 5.3 / F5）
import type { Recruitment, Status } from '../types'
import { isPast } from './date'

/** 現在人数 >= 定員 → full、>= 成立人数 → matched、それ以外 recruiting */
export function judgeStatus(current: number, min: number, capacity: number): Status {
  if (current >= capacity) return 'full'
  if (current >= min) return 'matched'
  return 'recruiting'
}

/** 画面表示用の状態。中止はそのまま、日付を過ぎたものは開催済み */
export function displayStatus(r: Recruitment): Status {
  if (r.status === 'cancelled') return 'cancelled'
  if (isPast(r.date)) return 'finished'
  return judgeStatus(r.currentParticipants, r.minParticipants, r.capacity)
}

/** 「あと○人で成立」「成立！」「満員」などの見出し文言 */
export function remainingText(r: Recruitment): string {
  const s = displayStatus(r)
  if (s === 'cancelled') return '中止'
  if (s === 'finished') return '開催済み'
  if (s === 'full') return '満員'
  if (s === 'matched') return '成立！'
  return `あと${r.minParticipants - r.currentParticipants}人で成立`
}

/** 見出しに添える補足 */
export function subText(r: Recruitment): string | null {
  const s = displayStatus(r)
  if (s === 'matched') return `満員まであと${r.capacity - r.currentParticipants}人`
  if (s === 'recruiting') return `定員まであと${r.capacity - r.currentParticipants}人`
  return null
}

export const canJoin = (r: Recruitment) => {
  const s = displayStatus(r)
  return s === 'recruiting' || s === 'matched'
}
