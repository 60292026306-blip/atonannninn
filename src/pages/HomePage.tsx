// src/pages/HomePage.tsx — S1 トップ／募集一覧
import { Link } from 'react-router-dom'
import { useAppStore } from '../store/AppStore'
import { displayStatus } from '../lib/status'
import IssueData from '../components/IssueData'
import RecruitmentList from '../components/RecruitmentList'

export default function HomePage() {
  const { recruitments } = useAppStore()
  const oneMore = recruitments.filter(
    (r) => displayStatus(r) === 'recruiting' && r.minParticipants - r.currentParticipants === 1,
  ).length

  return (
    <div className="space-y-6">
      <section className="pt-2">
        <h1 className="font-display text-[clamp(1.9rem,8vw,3.2rem)] leading-[1.15]">
          あと<span className="bg-ball px-1">1人</span>で、
          <br />
          試合ができる。
        </h1>
        <p className="mt-3 max-w-xl text-pitch-soft">
          テニスは2人、フットサルは10人。球技は人数がそろわないと始まりません。
          近所で「あと何人」をそろえる募集掲示板です。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link to="/new" className="rounded-full bg-court px-5 py-2.5 font-bold text-white hover:brightness-110">
            募集を出す
          </Link>
          {oneMore > 0 && (
            <p className="text-sm">
              いま <span className="font-num text-xl font-bold">{oneMore}</span> 件が
              <span className="font-bold">あと1人で成立</span>
            </p>
          )}
        </div>
      </section>

      <IssueData />

      <section aria-labelledby="list-h" className="space-y-3">
        <h2 id="list-h" className="font-display text-xl">募集一覧</h2>
        <RecruitmentList />
      </section>
    </div>
  )
}
