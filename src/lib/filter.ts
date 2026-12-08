// src/lib/filter.ts — 募集の絞り込み（F2）。地域はサーバー側で登録した市町村に絞り済み
import type { Level, Recruitment } from '../types'
import { getSport } from '../data/sports'

export interface Filters {
  sportId: string
  level: Level | ''
  date: string
  keyword: string
}

export const EMPTY_FILTERS: Filters = { sportId: '', level: '', date: '', keyword: '' }

export const countActive = (f: Filters) => Object.values(f).filter((v) => v !== '').length

export function applyFilters(list: Recruitment[], f: Filters): Recruitment[] {
  const words = f.keyword.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return list.filter((r) => {
    if (f.sportId && r.sportId !== f.sportId) return false
    if (f.level && r.level !== f.level) return false
    if (f.date && r.date !== f.date) return false
    if (words.length) {
      const hay = [r.title, r.place, r.city, r.prefecture, r.comment, r.organizerName, getSport(r.sportId)?.name ?? '']
        .join(' ')
        .toLowerCase()
      if (!words.every((w) => hay.includes(w))) return false
    }
    return true
  })
}
