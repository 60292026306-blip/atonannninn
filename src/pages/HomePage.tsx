// src/pages/HomePage.tsx — S1 トップ／自分の町の募集一覧
import { Link } from 'react-router-dom'
import { CirclePlus, MapPin } from 'lucide-react'
import { useAppStore } from '../store/AppStore'
import { displayStatus } from '../lib/status'
import IssueData from '../components/IssueData'
import RecruitmentList from '../components/RecruitmentList'

export default function HomePage() {
  const { recruitments, profile } = useAppStore()
  const open = recruitments.filter((r) => ['recruiting', 'matched'].includes(displayStatus(r)))
  const oneMore = open.filter((r) => displayStatus(r) === 'recruiting' && r.minParticipants - r.currentParticipants === 1).length

  return (
    <div className="space-y-5">
      <section className="flex items-end justify-between gap-3 pt-1">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1 text-sm font-bold text-muted">
            <MapPin aria-hidden size={15} /> {profile?.prefecture} {profile?.city}
          </p>
          <h1 className="font-display text-[clamp(1.5rem,6.5vw,2.6rem)] leading-tight">
            あと<span className="bg-ball px-1">1人</span>で、
            <br className="sm:hidden" />
            試合ができる。
          </h1>
        </div>
        <Link
          to="/new"
          aria-label="募集を出す"
          className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-court text-white shadow-[0_4px_0_0_var(--color-pitch)] hover:brightness-110 sm:hidden"
        >
          <CirclePlus aria-hidden size={28} />
        </Link>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <Stat value={open.length} label="受付中" emoji="📣" />
        <Stat value={oneMore} label="あと1人で成立" emoji="🔥" highlight={oneMore > 0} />
      </div>

      <section aria-labelledby="list-h" className="space-y-3">
        <h2 id="list-h" className="font-display text-xl">{profile?.city}の募集</h2>
        <RecruitmentList />
      </section>

      <IssueData />
    </div>
  )
}

function Stat({ value, label, emoji, highlight }: { value: number; label: string; emoji: string; highlight?: boolean }) {
  return (
    <div className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 ${highlight ? 'border-ball-deep/30 bg-ball/50' : 'border-rule bg-paper'}`}>
      <span aria-hidden className="text-2xl">{emoji}</span>
      <p className="min-w-0">
        <span className="block font-num text-3xl font-bold leading-none">{value}</span>
        <span className="text-xs font-bold text-pitch-soft">{label}</span>
      </p>
    </div>
  )
}
