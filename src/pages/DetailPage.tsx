// src/pages/DetailPage.tsx — S2 募集詳細・S5 成立表示（F3・F4・F5）
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppStore } from '../store/AppStore'
import { getSport } from '../data/sports'
import { levelLabel } from '../data/master'
import { canJoin, displayStatus, remainingText, subText } from '../lib/status'
import { formatDate, formatTimeRange } from '../lib/date'
import SlotMeter from '../components/SlotMeter'
import { LevelTag, SportTag, StatusTag } from '../components/Tags'

export default function DetailPage() {
  const { id = '' } = useParams()
  const { recruitments, loading, profile, setProfile, join, cancel, cancelRecruitment } = useAppStore()
  const r = recruitments.find((x) => x.id === id)
  const [nameInput, setNameInput] = useState('')
  const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  if (!r && loading) return <p className="py-10 text-center text-muted">読み込み中…</p>

  if (!r) {
    return (
      <div className="py-10 text-center">
        <p className="font-bold">この募集は見つかりませんでした。</p>
        <p className="mt-1 text-sm text-muted">削除されたか、URLが間違っている可能性があります。</p>
        <Link to="/" className="mt-4 inline-block rounded-full bg-court px-5 py-2 font-bold text-white">一覧に戻る</Link>
      </div>
    )
  }

  const status = displayStatus(r)
  const sport = getSport(r.sportId)
  const isOrganizer = !!r.isOrganizer
  const isJoined = !!r.isJoined
  const needsName = !profile.name.trim()

  const handleJoin = async () => {
    let asName: string | undefined
    if (needsName) {
      asName = nameInput.trim()
      if (!asName) return setNotice({ tone: 'error', text: '表示名を入れてから参加してください。' })
    }
    setBusy(true)
    const res = await join(r.id, asName)
    setBusy(false)
    if (!res.ok) return setNotice({ tone: 'error', text: res.message })
    if (asName) void setProfile({ ...profile, name: asName })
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
      <Link to="/" className="text-sm font-bold text-court">← 一覧に戻る</Link>

      {r.isSample && (
        <p className="rounded-xl border border-dashed border-pitch/40 bg-paper px-3 py-2 text-sm">
          <strong>動作確認用のサンプル募集です。</strong>実際には開催されません。参加ボタンは試しに押してかまいません。
        </p>
      )}

      {/* S5 成立表示 */}
      {status === 'matched' && (
        <div key="matched" role="status" className="animate-pop rounded-2xl bg-ball p-4 text-pitch">
          <p className="font-display text-2xl">マッチング成立！</p>
          <p className="text-sm">成立人数の{r.minParticipants}人がそろいました。定員まではまだ参加できます。</p>
        </div>
      )}
      {status === 'full' && (
        <div key="full" role="status" className="animate-pop rounded-2xl bg-clay p-4 text-white">
          <p className="font-display text-2xl">満員のため締切</p>
          <p className="text-sm">定員の{r.capacity}人に達しました。</p>
        </div>
      )}
      {(status === 'cancelled' || status === 'finished') && (
        <div className="rounded-2xl bg-rule p-4">
          <p className="font-bold">{status === 'cancelled' ? 'この募集は中止になりました。' : 'この募集は開催済みです。'}</p>
        </div>
      )}

      <header className="rounded-2xl border border-rule bg-paper p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <SportTag sportId={r.sportId} />
          <StatusTag status={status} />
        </div>
        <h1 className="mt-2 text-2xl font-bold leading-snug break-words">{r.title}</h1>
        <div className="mt-2"><LevelTag level={r.level} /></div>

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
          ) : canJoin(r) ? (
            <>
              {needsName && (
                <div>
                  <label className="label" htmlFor="join-name">表示名（ニックネーム）</label>
                  <input
                    id="join-name"
                    className="field"
                    maxLength={20}
                    placeholder="例：たろう"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                  />
                  <p className="mt-1 text-xs text-muted">本名は入れないでください。マイページで変更できます。</p>
                </div>
              )}
              <button
                type="button"
                onClick={handleJoin}
                disabled={busy}
                className="w-full rounded-full bg-court px-5 py-3 font-bold text-white hover:brightness-110 disabled:opacity-60"
              >
                {busy ? '送信中…' : '参加する'}
              </button>
            </>
          ) : (
            <button type="button" disabled className="w-full cursor-not-allowed rounded-full bg-rule px-5 py-3 font-bold text-muted">
              {status === 'full' ? '満員のため参加できません' : '受付は終了しています'}
            </button>
          )}
        </div>
      </header>

      <section className="rounded-2xl border border-rule bg-paper p-4 sm:p-5">
        <h2 className="text-sm font-bold text-muted">募集の内容</h2>
        <dl className="mt-2 divide-y divide-rule text-sm">
          <Row k="種目" v={sport?.name ?? r.sportId} />
          <Row k="日時" v={`${formatDate(r.date)} ${formatTimeRange(r.startTime, r.endTime)}`} />
          <Row k="地域" v={`${r.prefecture} ${r.city}`} />
          <Row k="場所" v={r.place} />
          <Row k="レベル" v={levelLabel(r.level)} />
          <Row k="成立人数" v={`${r.minParticipants}人`} />
          <Row k="定員" v={`${r.capacity}人`} />
          <Row k="主催者" v={r.organizerName} />
        </dl>
      </section>

      <section className="rounded-2xl border border-rule bg-paper p-4 sm:p-5">
        <h2 className="text-sm font-bold text-muted">主催者からのひとこと（持ち物・費用の目安）</h2>
        <p className="mt-2 whitespace-pre-wrap break-words">{r.comment || '（コメントはありません）'}</p>
      </section>

      <section className="rounded-2xl border border-rule bg-paper p-4 sm:p-5">
        <h2 className="text-sm font-bold text-muted">参加者（{r.currentParticipants}人）</h2>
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
              {i === 0 && <span className="ml-1 text-xs font-bold text-court">主催</span>}
              {isJoined && n === profile.name && i !== 0 && <span className="ml-1 text-xs font-bold text-court">あなた</span>}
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

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-3 py-2">
      <dt className="w-20 shrink-0 text-muted">{k}</dt>
      <dd className="min-w-0 break-words font-medium">{v}</dd>
    </div>
  )
}
