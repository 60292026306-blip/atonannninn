// src/types.ts
export type Level = 'beginner' | 'enjoy' | 'experienced' | 'competitive'
export type Status = 'recruiting' | 'matched' | 'full' | 'cancelled' | 'finished'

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
  favoriteSportId: string
  level: Level | ''
}
