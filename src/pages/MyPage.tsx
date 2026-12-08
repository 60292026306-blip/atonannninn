// src/pages/MyPage.tsx — S4 マイページ（F7）
import { Link } from 'react-router-dom'
import { CalendarCheck, Megaphone, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { useAppStore } from '../store/AppStore'
import type { Recruitment } from '../types'
import RecruitmentCard from '../components/RecruitmentCard'
import ProfileForm from '../components/ProfileForm'

export default function MyPage() {
  const { profile, register, recruitments } = useAppStore()
  const organized = recruitments.filter((r) => r.isOrganizer)
  const joined = recruitments.filter((r) => r.isJoined)

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl">マイページ</h1>

      <MySection icon={<Megaphone size={20} />} title="主催した募集" list={organized} mine="主催" empty="まだ募集を出していません" cta={{ to: '/new', label: '募集を出す' }} />
      <MySection icon={<CalendarCheck size={20} />} title="参加する募集" list={joined} mine="参加中" empty="まだ参加した募集はありません" cta={{ to: '/search', label: '募集を探す' }} />

      <details className="group rounded-2xl border border-rule bg-paper p-4 sm:p-5">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-bold">
          <UserRound aria-hidden size={20} className="text-court" />
          <span className="min-w-0 flex-1 truncate">
            {profile?.name}
            <span className="ml-2 text-sm font-normal text-muted">{profile?.prefecture} {profile?.city}</span>
          </span>
          <span className="shrink-0 rounded-full border border-pitch px-3 py-1 text-xs">登録内容を変更</span>
        </summary>
        <div className="mt-4">
          <ProfileForm initial={profile} submitLabel="保存する" onSubmit={register} warnRegionChange />
          <p className="mt-3 text-xs text-muted">
            登録はこの端末にひもづいています。ブラウザのデータを消したり別の端末を使ったりすると、新しく登録し直しになります。
          </p>
        </div>
      </details>
    </div>
  )
}

function MySection({ icon, title, list, mine, empty, cta }: { icon: ReactNode; title: string; list: Recruitment[]; mine: '主催' | '参加中'; empty: string; cta: { to: string; label: string } }) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 font-display text-lg">
        <span aria-hidden className="text-court">{icon}</span>
        {title} <span className="font-num text-base text-muted">{list.length}</span>
      </h2>
      {list.length === 0 ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-pitch/30 p-4 text-sm">
          <p>{empty}</p>
          <Link to={cta.to} className="shrink-0 rounded-full bg-court px-4 py-2 font-bold text-white">{cta.label}</Link>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => <li key={r.id}><RecruitmentCard r={r} mine={mine} /></li>)}
        </ul>
      )}
    </section>
  )
}
