// src/components/FilterBar.tsx — 種目・レベル・日付・キーワードの絞り込み（F2）
// 地域は登録した市町村に固定なので、ここでは選ばない
import type { ReactNode } from 'react'
import { CalendarDays, Search, X } from 'lucide-react'
import { SPORTS } from '../data/sports'
import { LEVELS } from '../data/master'
import { countActive, EMPTY_FILTERS, type Filters } from '../lib/filter'
import { LEVEL_ICON } from './Tags'

interface Props {
  value: Filters
  onChange: (f: Filters) => void
  autoFocus?: boolean
}

export default function FilterBar({ value, onChange, autoFocus }: Props) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => onChange({ ...value, [k]: v })
  const active = countActive(value)

  return (
    <section aria-label="募集を絞り込む" className="space-y-2.5">
      <div className="flex gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">キーワード</span>
          <Search aria-hidden size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            className="field pl-10"
            placeholder="キーワード"
            value={value.keyword}
            autoFocus={autoFocus}
            onChange={(e) => set('keyword', e.target.value)}
          />
        </label>
        <label className="relative w-[8.5rem] shrink-0">
          <span className="sr-only">日付</span>
          <CalendarDays aria-hidden size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="date" aria-label="日付" className="field pl-10" value={value.date} onChange={(e) => set('date', e.target.value)} />
        </label>
      </div>

      {/* 種目：絵文字のボタンを横スクロール */}
      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1" role="group" aria-label="種目">
        <Chip active={value.sportId === ''} onClick={() => set('sportId', '')}>すべて</Chip>
        {SPORTS.map((s) => (
          <Chip key={s.id} active={value.sportId === s.id} onClick={() => set('sportId', value.sportId === s.id ? '' : s.id)}>
            <span aria-hidden className="text-lg leading-none">{s.emoji}</span>
            <span className="text-xs">{s.name.split('・')[0]}</span>
          </Chip>
        ))}
      </div>

      {/* レベル：アイコンのボタン */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="レベル">
        {LEVELS.map((l) => {
          const Icon = LEVEL_ICON[l.id]
          return (
            <Chip key={l.id} small active={value.level === l.id} onClick={() => set('level', value.level === l.id ? '' : l.id)}>
              <Icon aria-hidden size={15} strokeWidth={2.4} />
              <span className="text-xs">{l.label}</span>
            </Chip>
          )
        })}
        {active > 0 && (
          <button
            type="button"
            onClick={() => onChange(EMPTY_FILTERS)}
            className="ml-auto inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold text-court"
          >
            <X aria-hidden size={14} /> クリア
          </button>
        )}
      </div>
    </section>
  )
}

function Chip({ active, onClick, children, small }: { active: boolean; onClick: () => void; children: ReactNode; small?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border font-bold transition ${
        small ? 'px-2.5 py-1' : 'px-3 py-1.5'
      } ${active ? 'border-pitch bg-pitch text-chalk' : 'border-rule bg-paper text-pitch-soft hover:border-pitch/50'}`}
    >
      {children}
    </button>
  )
}
