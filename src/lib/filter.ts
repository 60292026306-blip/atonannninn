// src/lib/filter.ts — 募集の絞り込み（F2）
import type { Level, Recruitment } from '../types'
import { getSport } from '../data/sports'

export interface Filters {
  sportId: string
  prefecture: string
  city: string
  level: Level | ''
  date: string
  keyword: string
}

export const EMPTY_FILTERS: Filters = { sportId: '', prefecture: '', city: '', level: '', date: '', keyword: '' }

export const countActive = (f: Filters) => Object.values(f).filter((v) => v !== '').length

export function applyFilters(list: Recruitment[], f: Filters): Recruitment[] {
  const city = f.city.trim()
  const words = f.keyword.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return list.filter((r) => {
    if (f.sportId && r.sportId !== f.sportId) return false
    if (f.prefecture && r.prefecture !== f.prefecture) return false
    if (city && !r.city.includes(city)) return false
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
