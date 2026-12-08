// src/components/RecruitmentList.tsx — 絞り込み＋募集カード一覧（F1・F2）
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useAppStore } from '../store/AppStore'
import { applyFilters, EMPTY_FILTERS, type Filters } from '../lib/filter'
import FilterBar from './FilterBar'
import RecruitmentCard from './RecruitmentCard'

export default function RecruitmentList({ autoFocus }: { autoFocus?: boolean }) {
  const { recruitments, organizedIds, joinedIds, loading, loadError, refresh, profile } = useAppStore()
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const list = useMemo(() => applyFilters(recruitments, filters), [recruitments, filters])

  return (
    <div className="space-y-4">
      <FilterBar value={filters} onChange={setFilters} autoFocus={autoFocus} />

      {loadError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-clay-soft px-3 py-2 text-sm text-clay">
          <span className="font-bold">{loadError}</span>
          <button type="button" onClick={() => void refresh()} className="rounded-full border border-clay px-3 py-1 font-bold">
            再読み込み
          </button>
        </div>
      )}

      {loading ? (
        <p className="py-8 text-center text-muted" aria-live="polite">募集を読み込み中…</p>
      ) : (
      <>
      <p className="text-sm text-muted" aria-live="polite">
        <span className="font-num text-lg font-bold text-pitch">{list.length}</span> 件
      </p>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-pitch/30 p-6 text-center">
          <p aria-hidden className="text-4xl">🏟️</p>
          <p className="mt-2 font-bold">{recruitments.length === 0 ? `${profile?.city ?? 'この町'}の募集はまだありません` : 'この条件の募集はありません'}</p>
          <p className="mt-1 text-sm text-muted">最初の募集を出してみましょう。</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {recruitments.length > 0 && (
              <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className="rounded-full border border-pitch px-4 py-2 text-sm font-bold">
                条件をクリア
              </button>
            )}
            <Link to="/new" className="inline-flex items-center gap-1 rounded-full bg-court px-4 py-2 text-sm font-bold text-white">
              <Plus aria-hidden size={16} strokeWidth={3} /> 募集を出す
            </Link>
          </div>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => (
            <li key={r.id}>
              <RecruitmentCard
                r={r}
                mine={organizedIds.includes(r.id) ? '主催' : joinedIds.includes(r.id) ? '参加中' : undefined}
              />
            </li>
          ))}
        </ul>
      )}
      </>
      )}
    </div>
  )
}
