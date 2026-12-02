// src/data/sports.ts — 競技マスタ（仕様書 5.1）
import type { Sport } from '../types'

export const SPORTS: Sport[] = [
  { id: 'tennis', name: 'テニス', minParticipants: 2, defaultCapacity: 4, category: 'ball', emoji: '🎾' },
  { id: 'badminton', name: 'バドミントン', minParticipants: 2, defaultCapacity: 4, category: 'ball', emoji: '🏸' },
  { id: 'table_tennis', name: '卓球', minParticipants: 2, defaultCapacity: 4, category: 'ball', emoji: '🏓' },
  { id: 'futsal', name: 'フットサル', minParticipants: 10, defaultCapacity: 14, category: 'ball', emoji: '⚽' },
  { id: 'soccer', name: 'サッカー', minParticipants: 14, defaultCapacity: 22, category: 'ball', emoji: '🥅' },
  { id: 'basketball', name: 'バスケットボール', minParticipants: 6, defaultCapacity: 10, category: 'ball', emoji: '🏀' },
  { id: 'volleyball', name: 'バレーボール', minParticipants: 8, defaultCapacity: 12, category: 'ball', emoji: '🏐' },
  { id: 'baseball', name: '野球・ソフトボール', minParticipants: 12, defaultCapacity: 18, category: 'ball', emoji: '⚾' },
  { id: 'running', name: 'ランニング・ウォーキング', minParticipants: 2, defaultCapacity: 20, category: 'other', emoji: '👟' },
]

export const getSport = (id: string): Sport | undefined => SPORTS.find((s) => s.id === id)
