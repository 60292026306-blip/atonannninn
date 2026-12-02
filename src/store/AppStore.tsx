// src/store/AppStore.tsx — 募集データ（共有DB）と利用者情報（端末内）の状態と操作
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Level, Profile, Recruitment } from '../types'
import { load, save } from '../lib/storage'
import { api, ApiError } from '../lib/api'
import type { RecruitmentInput } from '../lib/validate'

export type NewRecruitment = Omit<RecruitmentInput, 'level'> & { level: Level }

type Result = { ok: true; recruitment?: Recruitment } | { ok: false; message: string }
type CreateResult = { ok: true; recruitment: Recruitment } | { ok: false; message: string }

interface AppState {
  recruitments: Recruitment[]
  loading: boolean
  loadError: string | null
  refresh: () => Promise<void>
  profile: Profile
  organizedIds: string[]
  joinedIds: string[]
  setProfile: (p: Profile) => Promise<Result>
  join: (id: string, asName?: string) => Promise<Result>
  cancel: (id: string) => Promise<Result>
  cancelRecruitment: (id: string) => Promise<Result>
  report: (id: string, reason: string) => Promise<Result>
  create: (input: NewRecruitment, organizer?: string) => Promise<CreateResult>
}

const Ctx = createContext<AppState | null>(null)

const EMPTY_PROFILE: Profile = { name: '', favoriteSportId: '', level: '' }
const POLL_MS = 20_000

const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : 'エラーが起きました。もう一度お試しください。')

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [recruitments, setRecruitments] = useState<Recruitment[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [profile, setProfileState] = useState<Profile>(() => load('profile', EMPTY_PROFILE))

  useEffect(() => { save('profile', profile) }, [profile])

  const refresh = useCallback(async () => {
    try {
      setRecruitments(await api.list())
      setLoadError(null)
    } catch (e) {
      setLoadError(messageOf(e))
    } finally {
      setLoading(false)
    }
  }, [])

  // 最初に読み込み、画面が見えている間は定期的に最新にする（他の人の参加を反映）
  useEffect(() => {
    void refresh()
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh()
    }, POLL_MS)
    const onVisible = () => { if (document.visibilityState === 'visible') void refresh() }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refresh])

  const upsert = (rec: Recruitment) =>
    setRecruitments((list) => (list.some((r) => r.id === rec.id) ? list.map((r) => (r.id === rec.id ? rec : r)) : [rec, ...list]))

  const organizedIds = useMemo(() => recruitments.filter((r) => r.isOrganizer).map((r) => r.id), [recruitments])
  const joinedIds = useMemo(() => recruitments.filter((r) => r.isJoined).map((r) => r.id), [recruitments])

  // 表示名を変えたら、自分が主催・参加している募集の名前もサーバー側でそろえる
  const setProfile = useCallback(
    async (next: Profile): Promise<Result> => {
      const newName = next.name.trim()
      const renamed = !!profile.name && profile.name !== newName
      if (renamed && newName && recruitments.some((r) => r.isOrganizer || r.isJoined)) {
        try {
          await api.rename(newName)
        } catch (e) {
          return { ok: false, message: messageOf(e) }
        }
      }
      setProfileState({ ...next, name: newName })
      if (renamed) void refresh()
      return { ok: true }
    },
    [profile.name, recruitments, refresh],
  )

  const run = useCallback(async (fn: () => Promise<Recruitment>): Promise<Result> => {
    try {
      const rec = await fn()
      upsert(rec)
      return { ok: true, recruitment: rec }
    } catch (e) {
      void refresh() // 他の人の操作で状態が変わっている可能性があるので取り直す
      return { ok: false, message: messageOf(e) }
    }
  }, [refresh])

  const join = useCallback(
    (id: string, asName?: string) => {
      const name = (asName ?? profile.name).trim()
      if (!name) return Promise.resolve<Result>({ ok: false, message: '参加するには表示名を入れてください。' })
      return run(() => api.join(id, name))
    },
    [profile.name, run],
  )
  const cancel = useCallback((id: string) => run(() => api.leave(id)), [run])
  const cancelRecruitment = useCallback((id: string) => run(() => api.cancel(id)), [run])

  const report = useCallback(async (id: string, reason: string): Promise<Result> => {
    try {
      await api.report(id, reason)
      return { ok: true }
    } catch (e) {
      return { ok: false, message: messageOf(e) }
    }
  }, [])

  const create = useCallback(
    async (input: NewRecruitment, organizer?: string): Promise<CreateResult> => {
      try {
        const rec = await api.create({ ...input, organizerName: (organizer ?? profile.name).trim() })
        upsert(rec)
        return { ok: true, recruitment: rec }
      } catch (e) {
        return { ok: false, message: messageOf(e) }
      }
    },
    [profile.name],
  )

  const value = useMemo(
    () => ({
      recruitments, loading, loadError, refresh, profile, organizedIds, joinedIds,
      setProfile, join, cancel, cancelRecruitment, report, create,
    }),
    [recruitments, loading, loadError, refresh, profile, organizedIds, joinedIds, setProfile, join, cancel, cancelRecruitment, report, create],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAppStore(): AppState {
  const v = useContext(Ctx)
  if (!v) throw new Error('AppStoreProvider の外で useAppStore が呼ばれました')
  return v
}
