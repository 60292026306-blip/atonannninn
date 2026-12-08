// src/pages/SearchPage.tsx — 探す（絞り込みを主役にした一覧）
import { useAppStore } from '../store/AppStore'
import RecruitmentList from '../components/RecruitmentList'

export default function SearchPage() {
  const { profile } = useAppStore()
  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl">{profile?.city}で探す</h1>
      <RecruitmentList autoFocus />
    </div>
  )
}
