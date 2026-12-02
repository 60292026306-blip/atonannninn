// src/components/RecruitmentCard.tsx — 募集カード（F1）
import { Link } from 'react-router-dom'
import type { Recruitment } from '../types'
import { displayStatus, remainingText } from '../lib/status'
import { formatDate, formatTimeRange } from '../lib/date'
import SlotMeter from './SlotMeter'
import { LevelTag, SportTag, StatusTag } from './Tags'

const HEAD_COLOR: Record<string, string> = {
  recruiting: 'text-court',
  matched: 'text-ball-deep',
  full: 'text-clay',
  cancelled: 'text-muted',
  finished: 'text-muted',
}

export default function RecruitmentCard({ r, mine }: { r: Recruitment; mine?: '主催' | '参加中' }) {
  const status = displayStatus(r)
  return (
    <Link
      to={`/r/${r.id}`}
      className="group block rounded-2xl border border-rule bg-paper p-4 transition hover:-translate-y-0.5 hover:border-pitch/40 hover:shadow-[0_6px_0_-2px_var(--color-rule)]"
    >
      <div className="flex items-center justify-between gap-2">
        <SportTag sportId={r.sportId} />
        <div className="flex shrink-0 items-center gap-1.5">
          {mine && (
            <span className="rounded border border-pitch px-1.5 py-0.5 text-[11px] font-bold">{mine}</span>
          )}
          <StatusTag status={status} />
        </div>
      </div>

      <h3 className="mt-1.5 text-base font-bold leading-snug break-words group-hover:underline">{r.title}</h3>

      <dl className="mt-1 space-y-0.5 text-sm text-pitch-soft">
        <div className="flex gap-2">
          <dt className="sr-only">日時</dt>
          <dd>
            {formatDate(r.date)} <span className="font-num text-[15px] font-semibold">{formatTimeRange(r.startTime, r.endTime)}</span>
          </dd>
        </div>
        <div>
          <dt className="sr-only">場所</dt>
          <dd className="break-words">
            {r.city} {r.place}
          </dd>
        </div>
      </dl>

      <div className="mt-2">
        <LevelTag level={r.level} />
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <p className={`font-display text-lg leading-none ${HEAD_COLOR[status]}`}>{remainingText(r)}</p>
        <p className="shrink-0 font-num text-2xl font-bold leading-none">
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
