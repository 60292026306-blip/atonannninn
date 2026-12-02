// src/components/SlotMeter.tsx
// 人数の進捗バー。定員の数だけ「枠」を並べ、埋まった枠を塗り、成立ラインに目印を立てる。
import type { Recruitment } from '../types'
import { displayStatus } from '../lib/status'

const FILL: Record<string, string> = {
  recruiting: 'bg-court',
  matched: 'bg-ball',
  full: 'bg-clay',
  cancelled: 'bg-muted/50',
  finished: 'bg-muted/50',
}

export default function SlotMeter({ r, size = 'md' }: { r: Recruitment; size?: 'md' | 'lg' }) {
  const status = displayStatus(r)
  const h = size === 'lg' ? 'h-5' : 'h-3'
  const slots = Array.from({ length: r.capacity }, (_, i) => i)

  return (
    <div
      role="progressbar"
      aria-label={`参加人数 ${r.currentParticipants}人 / 定員 ${r.capacity}人（成立 ${r.minParticipants}人）`}
      aria-valuemin={0}
      aria-valuemax={r.capacity}
      aria-valuenow={r.currentParticipants}
      className="w-full"
    >
      <div className="flex w-full gap-[3px]">
        {slots.map((i) => {
          const filled = i < r.currentParticipants
          const isLine = i === r.minParticipants - 1 // この枠が埋まると成立
          return (
            <div key={i} className="relative min-w-0 flex-1">
              <div
                className={`${h} rounded-[3px] ${
                  filled ? FILL[status] : 'border border-dashed border-pitch/25 bg-paper'
                } ${filled && status === 'matched' ? 'ring-1 ring-ball-deep/30' : ''}`}
              />
              {isLine && r.minParticipants < r.capacity && (
                <span
                  aria-hidden
                  className="absolute -right-[2.5px] -top-1 -bottom-1 w-[2px] rounded bg-pitch"
                />
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted">
        <span>成立 {r.minParticipants}人</span>
        <span>定員 {r.capacity}人</span>
      </div>
    </div>
  )
}
