// src/pages/CreatePage.tsx — S3 募集作成（F6）
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore, type NewRecruitment } from '../store/AppStore'
import { getSport, SPORTS } from '../data/sports'
import { LEVELS, PREFECTURES } from '../data/master'
import { todayISO } from '../lib/date'
import type { Level } from '../types'

type Form = Omit<NewRecruitment, 'level'> & { level: Level | '' }

const first = SPORTS[0]
const INITIAL: Form = {
  title: '', sportId: first.id, date: '', startTime: '', endTime: '',
  prefecture: '', city: '', place: '', level: '',
  minParticipants: first.minParticipants, capacity: first.defaultCapacity, comment: '',
}

export default function CreatePage() {
  const { profile, setProfile, create } = useAppStore()
  const navigate = useNavigate()
  const [form, setForm] = useState<Form>(() => {
    const sportId = profile.favoriteSportId || first.id
    return { ...INITIAL, sportId, ...sportDefaults(sportId) }
  })
  const [name, setName] = useState(profile.name)
  const [errors, setErrors] = useState<string[]>([])

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }))

  // 種目を選ぶと成立人数・定員の初期値を自動入力（あとから変更可）
  const onSport = (sportId: string) => setForm((f) => ({ ...f, sportId, ...sportDefaults(sportId) }))

  const lateNight = form.startTime !== '' && form.startTime >= '21:00'

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(form, name)
    setErrors(errs)
    if (errs.length) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (name.trim() !== profile.name) setProfile({ ...profile, name: name.trim() })
    // setProfile の反映前に create が走るため、主催者名はここで明示的に渡す
    const rec = create({ ...form, level: form.level as Level }, name.trim())
    navigate(`/r/${rec.id}`)
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl space-y-5" noValidate>
      <h1 className="font-display text-2xl">募集する</h1>

      {errors.length > 0 && (
        <div role="alert" className="rounded-xl bg-clay-soft p-3 text-sm text-clay">
          <p className="font-bold">入力を確認してください</p>
          <ul className="mt-1 list-disc pl-5">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}

      {/* 安全のための注意書き（仕様書 第8章） */}
      <aside className="rounded-xl border-l-4 border-court bg-court-soft p-3 text-sm">
        <p className="font-bold">募集を出す前に</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          <li>集合場所は公園・公共体育館・学校開放施設など<strong>公共の場所</strong>にしてください。</li>
          <li>電話番号・メールアドレス・SNSアカウントなどの<strong>連絡先は書かないで</strong>ください。</li>
          <li>名前は本名ではなくニックネームを使いましょう。</li>
        </ul>
      </aside>

      <fieldset className="space-y-4 rounded-2xl border border-rule bg-paper p-4">
        <legend className="px-1 text-sm font-bold text-muted">何をするか</legend>
        <div>
          <label className="label" htmlFor="sport">種目</label>
          <select id="sport" className="field" value={form.sportId} onChange={(e) => onSport(e.target.value)}>
            {SPORTS.map((s) => <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="title">タイトル</label>
          <input id="title" className="field" maxLength={40} placeholder="例：日曜の朝テニスしませんか" value={form.title} onChange={(e) => set('title', e.target.value)} />
        </div>
        <div>
          <span className="label">レベル</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="レベル">
            {LEVELS.map((l) => (
              <label
                key={l.id}
                className={`cursor-pointer rounded-xl border-2 px-2 py-2 text-center text-sm font-bold ${
                  form.level === l.id ? 'border-pitch bg-pitch text-chalk' : 'border-rule'
                }`}
              >
                <input type="radio" name="level" value={l.id} className="sr-only" checked={form.level === l.id} onChange={() => set('level', l.id)} />
                {l.label}
              </label>
            ))}
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4 rounded-2xl border border-rule bg-paper p-4">
        <legend className="px-1 text-sm font-bold text-muted">何人集めるか</legend>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="min">成立人数（あなたを含む）</label>
            <input id="min" type="number" inputMode="numeric" min={1} max={99} className="field font-num text-lg" value={form.minParticipants} onChange={(e) => set('minParticipants', toInt(e.target.value))} />
          </div>
          <div>
            <label className="label" htmlFor="cap">定員</label>
            <input id="cap" type="number" inputMode="numeric" min={1} max={99} className="field font-num text-lg" value={form.capacity} onChange={(e) => set('capacity', toInt(e.target.value))} />
          </div>
        </div>
        <p className="text-xs text-muted">
          {getSport(form.sportId)?.name}の目安：成立 {getSport(form.sportId)?.minParticipants}人／定員 {getSport(form.sportId)?.defaultCapacity}人。
          人数は自由に変えられます。
        </p>
      </fieldset>

      <fieldset className="space-y-4 rounded-2xl border border-rule bg-paper p-4">
        <legend className="px-1 text-sm font-bold text-muted">いつ・どこで</legend>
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
            21時以降に始まる募集です。未成年の方も見ている可能性があります。明るく人通りのある公共施設を選び、帰りの時間にも気をつけてください。
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="pref">都道府県</label>
            <select id="pref" className="field" value={form.prefecture} onChange={(e) => set('prefecture', e.target.value)}>
              <option value="">選んでください</option>
              {PREFECTURES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="city">市区町村</label>
            <input id="city" className="field" placeholder="例：宮崎市" value={form.city} onChange={(e) => set('city', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="place">場所（公共施設・公園など）</label>
          <input id="place" className="field" placeholder="例：市民の森公園 テニスコート" value={form.place} onChange={(e) => set('place', e.target.value)} />
        </div>
      </fieldset>

      <fieldset className="space-y-4 rounded-2xl border border-rule bg-paper p-4">
        <legend className="px-1 text-sm font-bold text-muted">ひとこと・主催者</legend>
        <div>
          <label className="label" htmlFor="cm">コメント（持ち物・費用の目安など。任意）</label>
          <textarea id="cm" rows={4} className="field" maxLength={300} placeholder="例：ラケットの貸し出しあり。コート代は1人300円ほど。" value={form.comment} onChange={(e) => set('comment', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="nm">あなたの表示名（ニックネーム）</label>
          <input id="nm" className="field" maxLength={20} placeholder="例：たろう" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
      </fieldset>

      <button type="submit" className="w-full rounded-full bg-court px-5 py-3.5 font-bold text-white hover:brightness-110">
        この内容で募集を出す
      </button>
    </form>
  )
}

function sportDefaults(sportId: string) {
  const s = getSport(sportId) ?? first
  return { minParticipants: s.minParticipants, capacity: s.defaultCapacity }
}

const toInt = (v: string) => (v === '' ? 0 : Math.trunc(Number(v)))

const CONTACT_PATTERN = /(\d{2,4}-?\d{2,4}-?\d{3,4})|([\w.+-]+@[\w-]+\.[\w.]+)|(line\s?id|@[a-z0-9_]{3,})/i

function validate(f: Form, name: string): string[] {
  const e: string[] = []
  if (!f.title.trim()) e.push('タイトルを入れてください。')
  if (!f.level) e.push('レベルを選んでください。')
  if (!f.date) e.push('開催日を選んでください。')
  else if (f.date < todayISO()) e.push('開催日は今日以降にしてください。')
  if (!f.startTime) e.push('開始時刻を入れてください。')
  if (f.endTime && f.startTime && f.endTime <= f.startTime) e.push('終了時刻は開始時刻より後にしてください。')
  if (!f.prefecture) e.push('都道府県を選んでください。')
  if (!f.city.trim()) e.push('市区町村を入れてください。')
  if (!f.place.trim()) e.push('場所を入れてください。')
  if (!Number.isFinite(f.minParticipants) || f.minParticipants < 1) e.push('成立人数は1人以上にしてください。')
  if (!Number.isFinite(f.capacity) || f.capacity < f.minParticipants) e.push('定員は成立人数以上にしてください。')
  if (f.capacity > 99) e.push('定員は99人以下にしてください。')
  if (!name.trim()) e.push('表示名を入れてください。')
  if (CONTACT_PATTERN.test(`${f.title} ${f.comment} ${f.place}`)) e.push('電話番号・メールアドレス・SNSのIDのような連絡先は書けません。')
  return e
}
