// src/store/AppStore.tsx — ユーザー登録（共有DB）と募集データの状態・操作
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Level, Profile, Recruitment } from '../types'
import { load, save } from '../lib/storage'
import { api, ApiError } from '../lib/api'
import type { RecruitmentInput } from '../lib/validate'

export type NewRecruitment = Omit<RecruitmentInput, 'level' | 'prefecture' | 'city'> & { level: Level }

type Result = { ok: true; recruitment?: Recruitment } | { ok: false; message: string }
type CreateResult = { ok: true; recruitment: Recruitment } | { ok: false; message: string }

/** checking: 登録を確認中 / none: 未登録 / ok: 登録済み / offline: サーバーに届かない */
export type AuthState = 'checking' | 'none' | 'ok' | 'offline'

interface AppState {
  auth: AuthState
  profile: Profile | null
  register: (p: Profile) => Promise<Result>
  retry: () => void
  recruitments: Recruitment[]
  loading: boolean
  loadError: string | null
  refresh: () => Promise<void>
  organizedIds: string[]
  joinedIds: string[]
  join: (id: string) => Promise<Result>
  cancel: (id: string) => Promise<Result>
  cancelRecruitment: (id: string) => Promise<Result>
  report: (id: string, reason: string) => Promise<Result>
  create: (input: NewRecruitment) => Promise<CreateResult>
}

const Ctx = createContext<AppState | null>(null)
const POLL_MS = 20_000

const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : 'エラーが起きました。もう一度お試しください。')

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>('checking')
  // 前回の登録内容を先に出しておき、サーバーの確認後に置きかえる
  const [profile, setProfile] = useState<Profile | null>(() => load<Profile | null>('profile3', null))
  const [recruitments, setRecruitments] = useState<Recruitment[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => { save('profile3', profile) }, [profile])

  const checkMe = useCallback(async () => {
    setAuth('checking')
    try {
      const me = await api.me()
      setProfile(me)
      // 性別が未回答の古い登録は、登録画面で選んでもらう（入力済みの内容は引きつぐ）
      setAuth(me.gender ? 'ok' : 'none')
    } catch (e) {
      if (e instanceof ApiError && e.code === 'NOT_REGISTERED') {
        setProfile(null)
        setAuth('none')
      } else {
        setAuth('offline')
      }
    }
  }, [])

  useEffect(() => { void checkMe() }, [checkMe])

  const refresh = useCallback(async () => {
    try {
      setRecruitments(await api.list())
      setLoadError(null)
    } catch (e) {
      if (e instanceof ApiError && e.code === 'NOT_REGISTERED') setAuth('none')
      setLoadError(messageOf(e))
    } finally {
      setLoading(false)
    }
  }, [])

  // 登録済みなら読み込み、画面が見えている間は定期的に最新にする（他の人の参加を反映）
  useEffect(() => {
    if (auth !== 'ok') return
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
  }, [auth, refresh])

  const register = useCallback(
    async (p: Profile): Promise<Result> => {
      try {
        const saved = await api.register(p)
        const regionChanged = !profile || profile.prefecture !== saved.prefecture || profile.city !== saved.city
        setProfile(saved)
        setAuth('ok')
        if (regionChanged) setLoading(true)
        void refresh()
        return { ok: true }
      } catch (e) {
        return { ok: false, message: messageOf(e) }
      }
    },
    [profile, refresh],
  )

  const upsert = (rec: Recruitment) =>
    setRecruitments((list) => (list.some((r) => r.id === rec.id) ? list.map((r) => (r.id === rec.id ? rec : r)) : [rec, ...list]))

  const organizedIds = useMemo(() => recruitments.filter((r) => r.isOrganizer).map((r) => r.id), [recruitments])
  const joinedIds = useMemo(() => recruitments.filter((r) => r.isJoined).map((r) => r.id), [recruitments])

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

  const join = useCallback((id: string) => run(() => api.join(id)), [run])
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

  const create = useCallback(async (input: NewRecruitment): Promise<CreateResult> => {
    try {
      const rec = await api.create(input)
      upsert(rec)
      return { ok: true, recruitment: rec }
    } catch (e) {
      return { ok: false, message: messageOf(e) }
    }
  }, [])

  const value = useMemo(
    () => ({
      auth, profile, register, retry: () => void checkMe(),
      recruitments, loading, loadError, refresh, organizedIds, joinedIds,
      join, cancel, cancelRecruitment, report, create,
    }),
    [auth, profile, register, checkMe, recruitments, loading, loadError, refresh, organizedIds, joinedIds, join, cancel, cancelRecruitment, report, create],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAppStore(): AppState {
  const v = useContext(Ctx)
  if (!v) throw new Error('AppStoreProvider の外で useAppStore が呼ばれました')
  return v
}
