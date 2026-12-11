// src/components/ProfileForm.tsx — ユーザー登録・変更のフォーム（登録画面とマイページで共用）
import { useState, type FormEvent, type ReactNode } from 'react'
import { MapPin, UserRound } from 'lucide-react'
import type { Level, Profile } from '../types'
import { SPORTS } from '../data/sports'
import { GENDERS, LEVELS, PREFECTURES } from '../data/master'
import { MUNICIPALITIES } from '../data/municipalities'
import { LIMITS, normalizeCity, validateUser } from '../lib/validate'
import { LEVEL_ICON } from './Tags'

const EMPTY: Profile = { name: '', prefecture: '', city: '', gender: '', favoriteSportIds: [], level: '' }

interface Props {
  initial: Profile | null
  submitLabel: string
  onSubmit: (p: Profile) => Promise<{ ok: true } | { ok: false; message: string }>
  /** 市町村を変えるときの注意を出す（マイページ用） */
  warnRegionChange?: boolean
}

export default function ProfileForm({ initial, submitLabel, onSubmit, warnRegionChange }: Props) {
  const [p, setP] = useState<Profile>({ ...EMPTY, ...initial })
  const [errors, setErrors] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => {
    setP((x) => ({ ...x, [k]: v }))
    setDone(false)
  }

  const regionChanged =
    !!initial && (initial.prefecture !== p.prefecture || initial.city !== normalizeCity(p.city))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next = { ...p, name: p.name.trim(), city: normalizeCity(p.city) }
    const errs = validateUser(next)
    setErrors(errs)
    if (errs.length) return
    setBusy(true)
    const res = await onSubmit(next)
    setBusy(false)
    if (!res.ok) return setErrors([res.message])
    setP(next)
    setDone(true)
  }

  const cities = MUNICIPALITIES[p.prefecture] ?? []

  // 都道府県を変えたら、その県にない市町村は選び直してもらう
  const onPrefecture = (prefecture: string) => {
    setP((x) => ({ ...x, prefecture, city: MUNICIPALITIES[prefecture]?.includes(x.city) ? x.city : '' }))
    setDone(false)
  }

  const toggleSport = (id: string) =>
    set('favoriteSportIds', p.favoriteSportIds.includes(id) ? p.favoriteSportIds.filter((x) => x !== id) : [...p.favoriteSportIds, id])

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {errors.length > 0 && (
        <ul role="alert" className="list-disc rounded-xl bg-clay-soft py-2 pl-8 pr-3 text-sm font-bold text-clay">
          {errors.map((x) => <li key={x}>{x}</li>)}
        </ul>
      )}

      <Field icon={<UserRound size={18} />} label="ニックネーム" htmlFor="pf-name" hint="本名は入れないでください">
        <input
          id="pf-name"
          className="field"
          maxLength={LIMITS.name}
          placeholder="例：たろう"
          autoComplete="nickname"
          value={p.name}
          onChange={(e) => set('name', e.target.value)}
        />
      </Field>

      <Field icon={<MapPin size={18} />} label="住んでいる地域" htmlFor="pf-pref" hint="この市町村の募集だけが表示されます">
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2">
          <select id="pf-pref" className="field" value={p.prefecture} onChange={(e) => onPrefecture(e.target.value)}>
            <option value="">都道府県</option>
            {PREFECTURES.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
          <select
            aria-label="市町村"
            className="field disabled:opacity-50"
            disabled={!p.prefecture}
            value={p.city}
            onChange={(e) => set('city', e.target.value)}
          >
            <option value="">{p.prefecture ? '市町村' : '← 先に都道府県'}</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </Field>

      {warnRegionChange && regionChanged && (
        <p role="status" className="rounded-xl bg-court-soft px-3 py-2 text-sm text-court">
          地域を変えると、見える募集が新しい市町村のものに切りかわります。
        </p>
      )}

      <fieldset>
        <legend className="label">性別</legend>
        <div className="grid grid-cols-[1fr_1fr_1.5fr] gap-1.5" role="radiogroup" aria-label="性別">
          {GENDERS.map((g) => {
            const on = p.gender === g.id
            return (
              <button
                key={g.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set('gender', g.id)}
                className={`whitespace-nowrap rounded-xl border-2 px-1 py-2.5 text-sm font-bold ${on ? 'border-pitch bg-pitch text-chalk' : 'border-rule bg-paper'}`}
              >
                {g.label}
              </button>
            )
          })}
        </div>
        <p className="mt-1 text-xs text-muted">他の人には表示されません。「女性」「男性」の募集に参加できるかの判定にだけ使います</p>
      </fieldset>

      <fieldset>
        <legend className="label">好きな種目（任意・いくつでも）</legend>
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-9">
          {SPORTS.map((s) => {
            const on = p.favoriteSportIds.includes(s.id)
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleSport(s.id)}
                className={`flex flex-col items-center rounded-xl border-2 px-1 py-1.5 ${on ? 'border-pitch bg-ball/40' : 'border-rule bg-paper'}`}
              >
                <span aria-hidden className="text-2xl leading-none">{s.emoji}</span>
                <span className="mt-1 w-full truncate text-center text-[10px] font-bold">{s.name.split('・')[0]}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">自分のレベル（任意）</legend>
        <div className="grid grid-cols-4 gap-1.5">
          {LEVELS.map((l) => {
            const Icon = LEVEL_ICON[l.id]
            const on = p.level === l.id
            return (
              <button
                key={l.id}
                type="button"
                aria-pressed={on}
                onClick={() => set('level', (on ? '' : l.id) as Level | '')}
                className={`flex flex-col items-center gap-1 rounded-xl border-2 px-1 py-2 ${on ? 'border-pitch bg-pitch text-chalk' : 'border-rule bg-paper'}`}
              >
                <Icon aria-hidden size={22} strokeWidth={2.2} />
                <span className="text-[11px] font-bold">{l.label}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-court px-5 py-3 font-bold text-white hover:brightness-110 disabled:opacity-60 sm:w-auto"
        >
          {busy ? '送信中…' : submitLabel}
        </button>
        {done && <span role="status" className="shrink-0 text-sm font-bold text-court">保存しました</span>}
      </div>
    </form>
  )
}

function Field({ icon, label, htmlFor, hint, children }: { icon: ReactNode; label: string; htmlFor: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label inline-flex items-center gap-1.5">
        <span aria-hidden className="text-court">{icon}</span>
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  )
}
