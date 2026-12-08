// src/lib/date.ts
const WEEK = ['日', '月', '火', '水', '木', '金', '土']

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const todayISO = () => toISODate(new Date())

export function addDays(base: Date, days: number): string {
  const d = new Date(base)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

/** 2026-12-07 → 12月7日（月） */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return `${m}月${d}日（${WEEK[date.getDay()]}）`
}

/** 2026-12-07 → 12/7（月） カード用の短い形 */
export function formatDateShort(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${m}/${d}（${WEEK[new Date(y, m - 1, d).getDay()]}）`
}

export function formatTimeRange(start: string, end: string): string {
  return end ? `${start}〜${end}` : `${start}〜`
}

export const isPast = (iso: string) => iso < todayISO()
