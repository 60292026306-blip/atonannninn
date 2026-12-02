// src/pages/MyPage.tsx — S4 マイページ（F7）
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAppStore } from '../store/AppStore'
import { SPORTS } from '../data/sports'
import { LEVELS } from '../data/master'
import type { Level, Recruitment } from '../types'
import RecruitmentCard from '../components/RecruitmentCard'

export default function MyPage() {
  const { profile, setProfile, recruitments, organizedIds, joinedIds, resetDemo } = useAppStore()
  const [draft, setDraft] = useState(profile)
  const [saved, setSaved] = useState(false)

  const organized = organizedIds.map((id) => recruitments.find((r) => r.id === id)).filter(Boolean) as Recruitment[]
  const joined = recruitments.filter((r) => joinedIds.includes(r.id))

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!draft.name.trim()) return
    setProfile(draft)
    setSaved(true)
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl">マイページ</h1>

      <form onSubmit={save} className="rounded-2xl border border-rule bg-paper p-4 sm:p-5">
        <h2 className="text-sm font-bold text-muted">プロフィール</h2>
        <p className="mt-1 text-xs text-muted">ログインはありません。この端末のブラウザにだけ保存されます。本名・住所・連絡先は入れないでください。</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="pn">表示名（ニックネーム）</label>
            <input id="pn" className="field" maxLength={20} placeholder="例：たろう" value={draft.name} onChange={(e) => { setDraft({ ...draft, name: e.target.value }); setSaved(false) }} />
          </div>
          <div>
            <label className="label" htmlFor="ps">好きな種目</label>
            <select id="ps" className="field" value={draft.favoriteSportId} onChange={(e) => { setDraft({ ...draft, favoriteSportId: e.target.value }); setSaved(false) }}>
              <option value="">選ばない</option>
              {SPORTS.map((s) => <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="pl">自分のレベル</label>
            <select id="pl" className="field" value={draft.level} onChange={(e) => { setDraft({ ...draft, level: e.target.value as Level | '' }); setSaved(false) }}>
              <option value="">選ばない</option>
              {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <button type="submit" disabled={!draft.name.trim()} className="rounded-full bg-pitch px-5 py-2 font-bold text-chalk disabled:opacity-40">
            保存する
          </button>
          {saved && <span role="status" className="text-sm font-bold text-court">保存しました</span>}
        </div>
      </form>

      <MySection title="主催した募集" list={organized} mine="主催" empty="まだ募集を出していません。" cta={{ to: '/new', label: '募集を出す' }} />
      <MySection title="参加した募集" list={joined} mine="参加中" empty="まだ参加した募集はありません。" cta={{ to: '/search', label: '募集を探す' }} />

      <details className="text-sm text-muted">
        <summary className="cursor-pointer">デモ用の設定</summary>
        <button
          type="button"
          onClick={() => { if (window.confirm('募集データをサンプルの状態に戻します。作成・参加した内容は消えます。よろしいですか？')) resetDemo() }}
          className="mt-2 rounded-full border border-clay px-4 py-1.5 font-bold text-clay"
        >
          募集データをサンプルに戻す
        </button>
      </details>
    </div>
  )
}

function MySection({ title, list, mine, empty, cta }: { title: string; list: Recruitment[]; mine: '主催' | '参加中'; empty: string; cta: { to: string; label: string } }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-lg">
        {title} <span className="font-num text-base text-muted">{list.length}件</span>
      </h2>
      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-pitch/30 p-5 text-center text-sm">
          <p>{empty}</p>
          <Link to={cta.to} className="mt-3 inline-block rounded-full bg-court px-4 py-2 font-bold text-white">{cta.label}</Link>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => <li key={r.id}><RecruitmentCard r={r} mine={mine} /></li>)}
        </ul>
      )}
    </section>
  )
}
