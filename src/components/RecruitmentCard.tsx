// src/components/RecruitmentCard.tsx — 募集カード（F1）。文字を減らし、アイコンと数字で読ませる
import { Link } from 'react-router-dom'
import { CalendarDays, Clock3, MapPin } from 'lucide-react'
import type { Recruitment } from '../types'
import { displayStatus, remainingText } from '../lib/status'
import { formatDateShort } from '../lib/date'
import SlotMeter from './SlotMeter'
import { GenderTag, InfoRow, LevelTag, SportTile, StatusTag } from './Tags'

const HEAD_COLOR: Record<string, string> = {
  recruiting: 'text-court',
  matched: 'text-ball-deep',
  full: 'text-clay',
  cancelled: 'text-muted',
  finished: 'text-muted',
}

export default function RecruitmentCard({ r, mine }: { r: Recruitment; mine?: '主催' | '参加中' }) {
  const status = displayStatus(r)
  const dim = status === 'cancelled' || status === 'finished'
  return (
    <Link
      to={`/r/${r.id}`}
      className={`group block rounded-2xl border border-rule bg-paper p-3.5 transition hover:-translate-y-0.5 hover:border-pitch/40 hover:shadow-[0_6px_0_-2px_var(--color-rule)] ${dim ? 'opacity-70' : ''}`}
    >
      <div className="flex gap-3">
        <SportTile sportId={r.sportId} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 font-bold leading-snug break-words group-hover:underline">{r.title}</h3>
            <StatusTag status={status} />
          </div>
          <div className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm text-pitch-soft">
            <InfoRow icon={CalendarDays} label="日付">{formatDateShort(r.date)}</InfoRow>
            <InfoRow icon={Clock3} label="開始">
              <span className="font-num text-[15px] font-semibold">{r.startTime}</span>
            </InfoRow>
            <div className="col-span-2">
              <InfoRow icon={MapPin} label="場所">{r.place}</InfoRow>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <LevelTag level={r.level} />
        <GenderTag rule={r.genderRule} genderlessOk={r.genderlessOk} />
        {mine && <span className="rounded-full border border-pitch px-2 py-0.5 text-xs font-bold">{mine}</span>}
        {r.isSample && <span className="rounded-full border border-dashed border-muted px-2 py-0.5 text-xs text-muted">サンプル</span>}
      </div>

      <div className="mt-2.5 flex items-end justify-between gap-3">
        <p className={`font-display text-lg leading-none ${HEAD_COLOR[status]}`}>{remainingText(r)}</p>
        <p className="shrink-0 font-num text-2xl font-bold leading-none" aria-label={`${r.currentParticipants}人参加 / 定員${r.capacity}人`}>
          {r.currentParticipants}
          <span className="text-base text-muted">/{r.capacity}人</span>
        </p>
      </div>
      <div className="mt-2">
        <SlotMeter r={r} />
      </div>
    </Link>
  )
}
