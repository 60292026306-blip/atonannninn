// src/lib/validate.ts — 募集・表示名の入力チェック（画面とサーバーの両方で使う）
import type { Level } from '../types'
import { SPORTS } from '../data/sports'
import { LEVELS, PREFECTURES } from '../data/master'

export interface RecruitmentInput {
  title: string
  sportId: string
  date: string
  startTime: string
  endTime: string
  prefecture: string
  city: string
  place: string
  level: Level | ''
  minParticipants: number
  capacity: number
  comment: string
}

export const LIMITS = { title: 40, city: 20, place: 60, comment: 300, name: 20, capacity: 99 }

/** 電話番号・メールアドレス・SNS ID らしき文字列 */
export const CONTACT_PATTERN = /(\d{2,4}-?\d{2,4}-?\d{3,4})|([\w.+-]+@[\w-]+\.[\w.]+)|(line\s?id|@[a-z0-9_]{3,})|(https?:\/\/)/i

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export function validateName(name: unknown): string | null {
  if (typeof name !== 'string' || !name.trim()) return '表示名を入れてください。'
  if (name.trim().length > LIMITS.name) return `表示名は${LIMITS.name}文字以内にしてください。`
  if (CONTACT_PATTERN.test(name)) return '表示名に連絡先のような文字は使えません。'
  return null
}

/** 問題があればメッセージの配列を返す。today は YYYY-MM-DD（日本時間） */
export function validateRecruitment(f: RecruitmentInput, today: string): string[] {
  const e: string[] = []
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  if (!str(f.title).trim()) e.push('タイトルを入れてください。')
  else if (f.title.trim().length > LIMITS.title) e.push(`タイトルは${LIMITS.title}文字以内にしてください。`)
  if (!SPORTS.some((s) => s.id === f.sportId)) e.push('種目を選んでください。')
  if (!LEVELS.some((l) => l.id === f.level)) e.push('レベルを選んでください。')
  if (!DATE_RE.test(str(f.date))) e.push('開催日を選んでください。')
  else if (f.date < today) e.push('開催日は今日以降にしてください。')
  if (!TIME_RE.test(str(f.startTime))) e.push('開始時刻を入れてください。')
  if (str(f.endTime) && !TIME_RE.test(f.endTime)) e.push('終了時刻の形式が正しくありません。')
  else if (f.endTime && f.startTime && f.endTime <= f.startTime) e.push('終了時刻は開始時刻より後にしてください。')
  if (!PREFECTURES.includes(f.prefecture)) e.push('都道府県を選んでください。')
  if (!str(f.city).trim()) e.push('市区町村を入れてください。')
  else if (f.city.trim().length > LIMITS.city) e.push(`市区町村は${LIMITS.city}文字以内にしてください。`)
  if (!str(f.place).trim()) e.push('場所を入れてください。')
  else if (f.place.trim().length > LIMITS.place) e.push(`場所は${LIMITS.place}文字以内にしてください。`)
  if (str(f.comment).length > LIMITS.comment) e.push(`コメントは${LIMITS.comment}文字以内にしてください。`)
  if (!Number.isInteger(f.minParticipants) || f.minParticipants < 1) e.push('成立人数は1人以上にしてください。')
  if (!Number.isInteger(f.capacity) || f.capacity < f.minParticipants) e.push('定員は成立人数以上にしてください。')
  if (f.capacity > LIMITS.capacity) e.push(`定員は${LIMITS.capacity}人以下にしてください。`)
  if (CONTACT_PATTERN.test(`${str(f.title)} ${str(f.comment)} ${str(f.place)} ${str(f.city)}`))
    e.push('電話番号・メールアドレス・SNSのID・URLのような連絡先は書けません。')
  return e
}

/** 日本時間の今日（サーバーは UTC で動くため） */
export function todayJST(now = new Date()): string {
  return new Date(now.getTime() + 9 * 3600_000).toISOString().slice(0, 10)
}
