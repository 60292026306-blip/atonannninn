// src/pages/CreatePage.tsx — S3 募集作成（F6）
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore, type NewRecruitment } from '../store/AppStore'
import { getSport, SPORTS } from '../data/sports'
import { GENDER_RULES, LEVELS } from '../data/master'
import { CalendarClock, HeartHandshake, MapPin, MessageSquareText, ShieldCheck, Trophy, UsersRound } from 'lucide-react'
import { LEVEL_ICON } from '../components/Tags'
import type { ReactNode } from 'react'
import { todayISO } from '../lib/date'
import { genderAllows, LIMITS, validateRecruitment } from '../lib/validate'
import type { GenderRule, Level } from '../types'

type Form = Omit<NewRecruitment, 'level'> & { level: Level | '' }

const first = SPORTS[0]
const INITIAL: Form = {
  title: '', sportId: first.id, date: '', startTime: '', endTime: '',
  place: '', level: '', genderRule: 'any', genderlessOk: true,
  minParticipants: first.minParticipants, capacity: first.defaultCapacity, comment: '',
}

export default function CreatePage() {
  const { profile, create } = useAppStore()
  const navigate = useNavigate()
  const [form, setForm] = useState<Form>(() => {
    const sportId = profile?.favoriteSportIds?.[0] || first.id
    return { ...INITIAL, sportId, ...sportDefaults(sportId) }
  })
  const [errors, setErrors] = useState<string[]>([])
  const [busy, setBusy] = useState(false)

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }))

  // 種目を選ぶと成立人数・定員の初期値を自動入力（あとから変更可）
  const onSport = (sportId: string) => setForm((f) => ({ ...f, sportId, ...sportDefaults(sportId) }))

  const lateNight = form.startTime !== '' && form.startTime >= '21:00'

  // 主催者も参加者なので、自分が入れない対象は選べない。ジェンダーレスの主催者は「歓迎」を外せない
  const myGender = profile?.gender ?? ''
  const ruleSelectable = (rule: GenderRule) => genderAllows(rule, true, myGender)
  const genderlessLocked = myGender === 'genderless'

  const showErrors = (errs: string[]) => {
    setErrors(errs)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    // 地域は登録した市町村で固定（サーバーでも上書きする）
    const errs = validateRecruitment({ ...form, prefecture: profile?.prefecture ?? '', city: profile?.city ?? '' }, todayISO())
    if (errs.length) return showErrors(errs)
    setBusy(true)
    const res = await create({ ...form, level: form.level as Level })
    setBusy(false)
    if (!res.ok) return showErrors([res.message])
    navigate(`/r/${res.recruitment.id}`)
  }


  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-4" noValidate>
      <h1 className="font-display text-2xl">募集する</h1>

      {errors.length > 0 && (
        <div role="alert" className="rounded-xl bg-clay-soft p-3 text-sm text-clay">
          <p className="font-bold">入力を確認してください</p>
          <ul className="mt-1 list-disc pl-5">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}

      {/* 種目：絵文字のタイルから選ぶ */}
      <Section icon={<Trophy size={18} />} title="種目">
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5" role="radiogroup" aria-label="種目">
          {SPORTS.map((s) => {
            const on = form.sportId === s.id
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onSport(s.id)}
                className={`flex flex-col items-center rounded-xl border-2 px-1 py-2 ${on ? 'border-pitch bg-ball/40' : 'border-rule bg-paper'}`}
              >
                <span aria-hidden className="text-3xl leading-none">{s.emoji}</span>
                <span className="mt-1 w-full truncate text-center text-xs font-bold">{s.name}</span>
              </button>
            )
          })}
        </div>
        <div>
          <label className="label" htmlFor="title">タイトル</label>
          <input id="title" className="field" maxLength={LIMITS.title} placeholder="例：日曜の朝テニスしませんか" value={form.title} onChange={(e) => set('title', e.target.value)} />
        </div>
        <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="レベル">
          {LEVELS.map((l) => {
            const Icon = LEVEL_ICON[l.id]
            const on = form.level === l.id
            return (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set('level', l.id)}
                className={`flex flex-col items-center gap-1 rounded-xl border-2 px-1 py-2 ${on ? 'border-pitch bg-pitch text-chalk' : 'border-rule bg-paper'}`}
              >
                <Icon aria-hidden size={22} strokeWidth={2.2} />
                <span className="text-[11px] font-bold">{l.label}</span>
              </button>
            )
          })}
        </div>
      </Section>

      <Section icon={<UsersRound size={18} />} title="人数">
        <div className="grid grid-cols-2 gap-3">
          <Stepper id="min" label="成立（あなたを含む）" value={form.minParticipants} onChange={(v) => set('minParticipants', v)} />
          <Stepper id="cap" label="定員" value={form.capacity} onChange={(v) => set('capacity', v)} />
        </div>
        <p className="text-xs text-muted">{getSport(form.sportId)?.name}の目安：成立 {getSport(form.sportId)?.minParticipants}人／定員 {getSport(form.sportId)?.defaultCapacity}人</p>
      </Section>

      <Section icon={<HeartHandshake size={18} />} title="参加できる人">
        <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="参加できる人">
          {GENDER_RULES.map((g) => {
            const on = form.genderRule === g.id
            const ok = ruleSelectable(g.id)
            return (
              <button
                key={g.id}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={!ok}
                onClick={() => setForm((f) => ({ ...f, genderRule: g.id, genderlessOk: true }))}
                className={`rounded-xl border-2 px-1 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-35 ${on ? 'border-pitch bg-pitch text-chalk' : 'border-rule bg-paper'}`}
              >
                {g.label}
              </button>
            )
          })}
        </div>
        {form.genderRule !== 'any' && (
          <label className="flex items-center gap-2.5 rounded-xl bg-chalk px-3 py-2.5 text-sm font-bold">
            <input
              type="checkbox"
              className="h-5 w-5 accent-court"
              checked={form.genderlessOk}
              disabled={genderlessLocked}
              onChange={(e) => set('genderlessOk', e.target.checked)}
            />
            ジェンダーレスの人も歓迎
          </label>
        )}
      </Section>

      <Section icon={<CalendarClock size={18} />} title="日時">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="date">開催日</label>
            <input id="date" type="date" min={todayISO()} className="field" value={form.date} onChange={(e) => set('date', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:col-span-2">
            <div>
              <label className="label" htmlFor="st">開始</label>
              <input id="st" type="time" className="field" value={form.startTime} onChange={(e) => set('startTime', e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="et">終了（任意）</label>
              <input id="et" type="time" className="field" value={form.endTime} onChange={(e) => set('endTime', e.target.value)} />
            </div>
          </div>
        </div>
        {lateNight && (
          <p role="status" className="rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">
            🌙 21時以降の募集です。明るく人通りのある公共施設を選び、帰りの時間に気をつけてください。
          </p>
        )}
      </Section>

      <Section icon={<MapPin size={18} />} title="場所">
        <p className="inline-flex items-center gap-1 rounded-full bg-chalk px-3 py-1 text-sm font-bold">
          <MapPin aria-hidden size={14} className="text-court" /> {profile?.prefecture} {profile?.city}
          <span className="sr-only">（登録した地域で募集します）</span>
        </p>
        <div>
          <label className="label" htmlFor="place">集合場所（公園・公共体育館など）</label>
          <input id="place" className="field" maxLength={LIMITS.place} placeholder="例：市民の森公園 テニスコート" value={form.place} onChange={(e) => set('place', e.target.value)} />
        </div>
      </Section>

      <Section icon={<MessageSquareText size={18} />} title="ひとこと（任意）">
        <textarea id="cm" aria-label="ひとこと" rows={3} className="field" maxLength={LIMITS.comment} placeholder="持ち物・費用の目安など" value={form.comment} onChange={(e) => set('comment', e.target.value)} />
      </Section>

      {/* 安全のための注意書き（仕様書 第8章）。短くアイコンで */}
      <ul className="grid gap-1.5 rounded-xl bg-court-soft p-3 text-sm text-pitch" aria-label="募集のルール">
        <li className="flex items-center gap-2"><ShieldCheck aria-hidden size={16} className="shrink-0 text-court" />公共の場所で集まる</li>
        <li className="flex items-center gap-2"><ShieldCheck aria-hidden size={16} className="shrink-0 text-court" />電話番号・メール・SNSは書かない</li>
        <li className="flex items-center gap-2"><ShieldCheck aria-hidden size={16} className="shrink-0 text-court" />{profile?.city}の人に公開され、主催者名は「{profile?.name}」</li>
      </ul>

      <button type="submit" disabled={busy} className="w-full rounded-full bg-court px-5 py-3.5 font-bold text-white hover:brightness-110 disabled:opacity-60">
        {busy ? '送信中…' : 'この内容で募集を出す'}
      </button>
    </form>
  )
}

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-3 rounded-2xl border border-rule bg-paper p-4">
      <legend className="flex items-center gap-1.5 px-1 text-sm font-bold text-pitch">
        <span aria-hidden className="text-court">{icon}</span>
        {title}
      </legend>
      {children}
    </fieldset>
  )
}

/** −／＋ボタンつきの人数入力 */
function Stepper({ id, label, value, onChange }: { id: string; label: string; value: number; onChange: (v: number) => void }) {
  const clamp = (v: number) => Math.max(1, Math.min(LIMITS.capacity, v))
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="flex items-stretch overflow-hidden rounded-[10px] border-[1.5px] border-rule bg-paper">
        <button type="button" aria-label={`${label}を1人減らす`} onClick={() => onChange(clamp(value - 1))} className="w-10 shrink-0 text-xl font-bold text-court">−</button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={1}
          max={LIMITS.capacity}
          className="w-full min-w-0 border-0 bg-transparent text-center font-num text-xl font-bold outline-none"
          value={value}
          onChange={(e) => onChange(toInt(e.target.value))}
        />
        <button type="button" aria-label={`${label}を1人増やす`} onClick={() => onChange(clamp(value + 1))} className="w-10 shrink-0 text-xl font-bold text-court">＋</button>
      </div>
    </div>
  )
}

function sportDefaults(sportId: string) {
  const s = getSport(sportId) ?? first
  return { minParticipants: s.minParticipants, capacity: s.defaultCapacity }
}

const toInt = (v: string) => (v === '' ? 0 : Math.trunc(Number(v)))
