// src/components/FilterBar.tsx — 種目・地域・レベル・日付・キーワードの絞り込み（F2）
import type { ReactNode } from 'react'
import { SPORTS } from '../data/sports'
import { LEVELS, PREFECTURES } from '../data/master'
import { countActive, EMPTY_FILTERS, type Filters } from '../lib/filter'

interface Props {
  value: Filters
  onChange: (f: Filters) => void
  autoFocus?: boolean
}

export default function FilterBar({ value, onChange, autoFocus }: Props) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => onChange({ ...value, [k]: v })
  const active = countActive(value)

  return (
    <section aria-label="募集を絞り込む" className="rounded-2xl border border-rule bg-paper p-3 sm:p-4">
      <label className="label" htmlFor="kw">キーワード</label>
      <input
        id="kw"
        type="search"
        className="field"
        placeholder="例：初心者　公園　ダブルス"
        value={value.keyword}
        autoFocus={autoFocus}
        onChange={(e) => set('keyword', e.target.value)}
      />

      {/* 種目はよく切り替えるので横スクロールのボタンにする */}
      <div className="mt-3">
        <span className="label">種目</span>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="種目">
          <Chip active={value.sportId === ''} onClick={() => set('sportId', '')}>すべて</Chip>
          {SPORTS.map((s) => (
            <Chip key={s.id} active={value.sportId === s.id} onClick={() => set('sportId', s.id)}>
              <span aria-hidden>{s.emoji}</span> {s.name}
            </Chip>
          ))}
        </div>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div>
          <label className="label" htmlFor="pref">都道府県</label>
          <select id="pref" className="field" value={value.prefecture} onChange={(e) => set('prefecture', e.target.value)}>
            <option value="">すべて</option>
            {PREFECTURES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="city">市区町村</label>
          <input id="city" className="field" placeholder="例：宮崎市" value={value.city} onChange={(e) => set('city', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="lv">レベル</label>
          <select id="lv" className="field" value={value.level} onChange={(e) => set('level', e.target.value as Filters['level'])}>
            <option value="">すべて</option>
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="dt">日付</label>
          <input id="dt" type="date" className="field" value={value.date} onChange={(e) => set('date', e.target.value)} />
        </div>
      </div>

      {active > 0 && (
        <button
          type="button"
          onClick={() => onChange(EMPTY_FILTERS)}
          className="mt-3 text-sm font-bold text-court underline underline-offset-4"
        >
          条件をすべてクリア（{active}件）
        </button>
      )}
    </section>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-bold transition ${
        active ? 'border-pitch bg-pitch text-chalk' : 'border-rule bg-paper text-pitch-soft hover:border-pitch/50'
      }`}
    >
      {children}
    </button>
  )
}
