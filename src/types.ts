// src/types.ts
export type Level = 'beginner' | 'enjoy' | 'experienced' | 'competitive'
export type Status = 'recruiting' | 'matched' | 'full' | 'cancelled' | 'finished'
/** 登録する性別。他の人には表示しない（参加条件の判定にだけ使う） */
export type Gender = 'female' | 'male' | 'genderless'
/** 募集の対象。female / male のときは genderlessOk でジェンダーレスの人も参加できる */
export type GenderRule = 'any' | 'female' | 'male'

export interface Sport {
  id: string
  name: string
  minParticipants: number
  defaultCapacity: number
  category: 'ball' | 'other'
  emoji: string
}

export interface Recruitment {
  id: string
  title: string
  sportId: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  endTime: string
  prefecture: string
  city: string
  place: string
  level: Level
  genderRule: GenderRule
  genderlessOk: boolean
  minParticipants: number
  capacity: number
  currentParticipants: number
  organizerName: string
  comment: string
  status: Status
  participantNames: string[]
  /** 以下はサーバーが返す、見ている人ごとの情報 */
  isSample?: boolean
  isOrganizer?: boolean
  isJoined?: boolean
}

/** ユーザー登録の内容（サーバーの users テーブル） */
export interface Profile {
  name: string
  prefecture: string
  city: string
  gender: Gender | ''
  /** 好きな種目（任意・複数） */
  favoriteSportIds: string[]
  level: Level | ''
}
