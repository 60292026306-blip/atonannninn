// src/lib/validate.ts — 募集・表示名の入力チェック（画面とサーバーの両方で使う）
import type { Gender, GenderRule, Level } from '../types'
import { SPORTS } from '../data/sports'
import { GENDERS, GENDER_RULES, LEVELS, PREFECTURES } from '../data/master'
import { MUNICIPALITIES } from '../data/municipalities'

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
  genderRule: GenderRule
  genderlessOk: boolean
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
  if (!GENDER_RULES.some((g) => g.id === f.genderRule)) e.push('参加できる人を選んでください。')
  if (typeof f.genderlessOk !== 'boolean') e.push('ジェンダーレスの人の参加を選んでください。')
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

/** 市町村名をそろえる（空白を取り除く）。「宮崎市」「三股町」「西米良村」「中央区」の形にする */
export const normalizeCity = (v: string) => v.replace(/[\s　]+/g, '')

/**
 * 性別による参加条件。だれでも／同じ性別／ジェンダーレス歓迎のときに参加できる。
 * ジェンダーレスの人は「だれでも」と「ジェンダーレス歓迎」の募集に参加できる。
 */
export function genderAllows(rule: GenderRule, genderlessOk: boolean, gender: Gender | ''): boolean {
  if (rule === 'any') return true
  if (gender === 'genderless') return genderlessOk
  return gender === rule
}

export const MAX_FAVORITES = SPORTS.length

export interface UserInput {
  name: string
  prefecture: string
  city: string
  gender: Gender | ''
  favoriteSportIds: string[]
  level: Level | ''
}

export function validateUser(u: UserInput): string[] {
  const e: string[] = []
  const nameErr = validateName(u.name)
  if (nameErr) e.push(nameErr)
  if (!PREFECTURES.includes(u.prefecture)) e.push('都道府県を選んでください。')
  const city = normalizeCity(typeof u.city === 'string' ? u.city : '')
  if (!city) e.push('市町村を選んでください。')
  else if (PREFECTURES.includes(u.prefecture) && !MUNICIPALITIES[u.prefecture]?.includes(city)) e.push('市町村を一覧から選んでください。')
  if (!GENDERS.some((g) => g.id === u.gender)) e.push('性別を選んでください。')
  const favs = u.favoriteSportIds
  if (!Array.isArray(favs) || favs.length > MAX_FAVORITES || favs.some((id) => !SPORTS.some((s) => s.id === id)))
    e.push('好きな種目が正しくありません。')
  if (u.level && !LEVELS.some((l) => l.id === u.level)) e.push('レベルが正しくありません。')
  return e
}
