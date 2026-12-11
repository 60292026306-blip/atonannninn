// src/pages/DetailPage.tsx — S2 募集詳細・S5 成立表示（F3・F4・F5）
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppStore } from '../store/AppStore'
import { ArrowLeft, CalendarDays, Clock3, Crown, MapPin, MessageSquareText, UsersRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { getSport } from '../data/sports'
import { canJoin, displayStatus, remainingText, subText } from '../lib/status'
import { formatDate, formatTimeRange } from '../lib/date'
import SlotMeter from '../components/SlotMeter'
import { GenderTag, LevelTag, SportTile, StatusTag } from '../components/Tags'
import { genderAllows } from '../lib/validate'

export default function DetailPage() {
  const { id = '' } = useParams()
  const { recruitments, loading, profile, join, cancel, cancelRecruitment } = useAppStore()
  const r = recruitments.find((x) => x.id === id)
  const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  if (!r && loading) return <p className="py-10 text-center text-muted">読み込み中…</p>

  if (!r) {
    return (
      <div className="py-10 text-center">
        <p aria-hidden className="text-4xl">🔍</p>
        <p className="mt-2 font-bold">この募集は見つかりませんでした</p>
        <p className="mt-1 text-sm text-muted">削除されたか、{profile?.city}以外の募集の可能性があります。</p>
        <Link to="/" className="mt-4 inline-block rounded-full bg-court px-5 py-2 font-bold text-white">一覧に戻る</Link>
      </div>
    )
  }

  const status = displayStatus(r)
  const sport = getSport(r.sportId)
  const isOrganizer = !!r.isOrganizer
  const isJoined = !!r.isJoined

  const handleJoin = async () => {
    setBusy(true)
    const res = await join(r.id)
    setBusy(false)
    if (!res.ok) return setNotice({ tone: 'error', text: res.message })
    // 直前に他の人が参加していることもあるので、サーバーが返した最新の人数で判定する
    const after = res.recruitment?.currentParticipants ?? r.currentParticipants + 1
    setNotice({ tone: 'ok', text: joinMessage(after, r.minParticipants, r.capacity) })
  }

  const handleCancel = async () => {
    setBusy(true)
    const res = await cancel(r.id)
    setBusy(false)
    setNotice(res.ok ? { tone: 'ok', text: '参加をキャンセルしました。' } : { tone: 'error', text: res.message })
  }

  const handleStop = async () => {
    if (!window.confirm('この募集を中止します。参加者の画面にも「中止」と表示されます。よろしいですか？')) return
    setBusy(true)
    const res = await cancelRecruitment(r.id)
    setBusy(false)
    setNotice(res.ok ? { tone: 'ok', text: '募集を中止しました。' } : { tone: 'error', text: res.message })
  }

  return (
    <article className="mx-auto max-w-2xl space-y-4">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-court"><ArrowLeft aria-hidden size={16} /> 一覧へ</Link>

      {r.isSample && (
        <p className="rounded-xl border border-dashed border-pitch/40 bg-paper px-3 py-2 text-sm">
          🧪 <strong>サンプル募集</strong>：実際には開催されません。参加ボタンは試しに押せます。
        </p>
      )}

      {/* S5 成立表示 */}
      {status === 'matched' && (
        <div key="matched" role="status" className="animate-pop rounded-2xl bg-ball p-4 text-pitch">
          <p className="font-display text-2xl">🎉 マッチング成立！</p>
          <p className="text-sm">{r.minParticipants}人そろいました。定員まで参加できます。</p>
        </div>
      )}
      {status === 'full' && (
        <div key="full" role="status" className="animate-pop rounded-2xl bg-clay p-4 text-white">
          <p className="font-display text-2xl">🔒 満員</p>
          <p className="text-sm">定員の{r.capacity}人に達しました。</p>
        </div>
      )}
      {(status === 'cancelled' || status === 'finished') && (
        <div className="rounded-2xl bg-rule p-4">
          <p className="font-bold">{status === 'cancelled' ? '🚫 この募集は中止になりました' : '🏁 この募集は開催済みです'}</p>
        </div>
      )}

      <header className="rounded-2xl border border-rule bg-paper p-4 sm:p-5">
        <div className="flex gap-3">
          <SportTile sportId={r.sportId} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusTag status={status} />
              <LevelTag level={r.level} />
              <GenderTag rule={r.genderRule} genderlessOk={r.genderlessOk} />
            </div>
            <h1 className="mt-1 text-xl font-bold leading-snug break-words sm:text-2xl">{r.title}</h1>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <Fact icon={CalendarDays} label="日付">{formatDate(r.date)}</Fact>
          <Fact icon={Clock3} label="時間"><span className="font-num text-base font-semibold">{formatTimeRange(r.startTime, r.endTime)}</span></Fact>
          <div className="col-span-2">
            <Fact icon={MapPin} label="場所">{r.place}<span className="ml-1 text-muted">（{r.city}）</span></Fact>
          </div>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="font-display text-2xl leading-none">{remainingText(r)}</p>
            {subText(r) && <p className="mt-1 text-sm text-muted">{subText(r)}</p>}
          </div>
          <p className="shrink-0 font-num text-4xl font-bold leading-none">
            {r.currentParticipants}
            <span className="text-xl text-muted">/{r.capacity}人</span>
          </p>
        </div>
        <div className="mt-3"><SlotMeter r={r} size="lg" /></div>

        {/* 参加・キャンセル（F4） */}
        <div className="mt-5 space-y-2">
          {notice && (
            <p
              role={notice.tone === 'error' ? 'alert' : 'status'}
              className={`rounded-lg px-3 py-2 text-sm font-bold ${
                notice.tone === 'ok' ? 'bg-court-soft text-court' : 'bg-clay-soft text-clay'
              }`}
            >
              {notice.text}
            </p>
          )}

          {isOrganizer ? (
            <>
              <p className="rounded-lg bg-chalk px-3 py-2 text-sm">あなたが主催している募集です。</p>
              {status !== 'cancelled' && status !== 'finished' && (
                <button
                  type="button"
                  onClick={handleStop}
                  disabled={busy}
                  className="w-full rounded-full border-2 border-clay px-5 py-3 font-bold text-clay hover:bg-clay-soft disabled:opacity-50"
                >
                  この募集を中止する
                </button>
              )}
            </>
          ) : isJoined ? (
            <button
              type="button"
              onClick={handleCancel}
              disabled={busy}
              className="w-full rounded-full border-2 border-pitch px-5 py-3 font-bold hover:bg-chalk"
            >
              参加をキャンセルする
            </button>
          ) : canJoin(r) && !genderAllows(r.genderRule, r.genderlessOk, profile?.gender ?? '') ? (
            <button type="button" disabled className="w-full cursor-not-allowed rounded-full bg-rule px-5 py-3 font-bold text-muted">
              参加できる人の条件に合いません
            </button>
          ) : canJoin(r) ? (
            <>
              <button
                type="button"
                onClick={handleJoin}
                disabled={busy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-court px-5 py-3.5 text-lg font-bold text-white hover:brightness-110 disabled:opacity-60"
              >
                <UsersRound aria-hidden size={20} />
                {busy ? '送信中…' : `「${profile?.name}」で参加する`}
              </button>
            </>
          ) : (
            <button type="button" disabled className="w-full cursor-not-allowed rounded-full bg-rule px-5 py-3 font-bold text-muted">
              {status === 'full' ? '満員のため参加できません' : '受付は終了しています'}
            </button>
          )}
        </div>
      </header>

      {r.comment && (
        <section className="flex gap-2.5 rounded-2xl border border-rule bg-paper p-4 sm:p-5">
          <MessageSquareText aria-hidden size={20} className="mt-0.5 shrink-0 text-court" />
          <div className="min-w-0">
            <h2 className="sr-only">主催者からのひとこと</h2>
            <p className="whitespace-pre-wrap break-words">{r.comment}</p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted"><Crown aria-hidden size={13} /> {r.organizerName}</p>
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-rule bg-paper p-4 sm:p-5">
        <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-muted"><UsersRound aria-hidden size={16} /> 参加者 {r.currentParticipants}人<span className="font-normal">（{sport?.name}・成立{r.minParticipants}人）</span></h2>
        <ol className="mt-2 flex flex-wrap gap-2">
          {r.participantNames.map((n, i) => (
            <li
              key={`${n}-${i}`}
              className={`rounded-full border px-3 py-1 text-sm ${
                i < r.minParticipants ? 'border-pitch bg-chalk' : 'border-rule'
              }`}
            >
              <span className="mr-1 font-num font-bold text-muted">{i + 1}</span>
              {n}
              {i === 0 && <Crown aria-label="主催" size={13} className="ml-1 inline text-court" />}
              {isJoined && n === profile?.name && i !== 0 && <span className="ml-1 text-xs font-bold text-court">あなた</span>}
            </li>
          ))}
        </ol>
      </section>

      {!isOrganizer && <ReportBox id={r.id} />}
    </article>
  )
}

function joinMessage(after: number, min: number, capacity: number) {
  if (after >= capacity) return '参加しました。これで満員です。'
  if (after === min) return '参加しました。あなたの参加でマッチング成立です！'
  return '参加しました。'
}

const REASONS = ['連絡先が書かれている', '不適切な内容', '危険な場所・時間', 'その他']

/** 通報（3件集まると自動で非表示になる） */
function ReportBox({ id }: { id: string }) {
  const { report } = useAppStore()
  const [reason, setReason] = useState(REASONS[0])
  const [done, setDone] = useState<string | null>(null)

  const send = async () => {
    const res = await report(id, reason)
    setDone(res.ok ? '通報を受け付けました。ご協力ありがとうございます。' : res.message)
  }

  return (
    <details className="text-sm text-muted">
      <summary className="cursor-pointer">この募集を通報する</summary>
      {done ? (
        <p role="status" className="mt-2 font-bold">{done}</p>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="report-reason">通報の理由</label>
          <select id="report-reason" className="field w-auto" value={reason} onChange={(e) => setReason(e.target.value)}>
            {REASONS.map((x) => <option key={x}>{x}</option>)}
          </select>
          <button type="button" onClick={send} className="rounded-full border border-clay px-4 py-1.5 font-bold text-clay">
            通報する
          </button>
          <p className="w-full text-xs">複数の人から通報があった募集は自動的に非表示になります。</p>
        </div>
      )}
    </details>
  )
}

function Fact({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-xl bg-chalk px-3 py-2">
      <Icon aria-hidden size={18} className="shrink-0 text-court" />
      <span className="sr-only">{label}：</span>
      <span className="min-w-0 break-words font-bold">{children}</span>
    </div>
  )
}
