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
}

export interface Profile {
  name: string
  favoriteSportId: string
  level: Level | ''
}
