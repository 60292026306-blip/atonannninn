// src/store/AppStore.tsx — 募集データ・利用者情報の状態と操作（localStorage に保存）
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Profile, Recruitment } from '../types'
import { createSampleRecruitments } from '../data/sampleRecruitments'
import { has, load, save } from '../lib/storage'
import { canJoin, judgeStatus } from '../lib/status'

export type NewRecruitment = Omit<Recruitment, 'id' | 'currentParticipants' | 'status' | 'participantNames' | 'organizerName'>

type Result = { ok: true } | { ok: false; message: string }

interface AppState {
  recruitments: Recruitment[]
  profile: Profile
  organizedIds: string[]
  joinedIds: string[]
  setProfile: (p: Profile) => void
  join: (id: string, asName?: string) => Result
  cancel: (id: string) => Result
  create: (input: NewRecruitment, organizer?: string) => Recruitment
  resetDemo: () => void
}

const Ctx = createContext<AppState | null>(null)

const EMPTY_PROFILE: Profile = { name: '', favoriteSportId: '', level: '' }

function initialRecruitments(): Recruitment[] {
  if (has('recruitments')) return load<Recruitment[]>('recruitments', [])
  return createSampleRecruitments()
}

const withCount = (r: Recruitment, names: string[]): Recruitment => ({
  ...r,
  participantNames: names,
  currentParticipants: names.length,
  status: r.status === 'cancelled' ? 'cancelled' : judgeStatus(names.length, r.minParticipants, r.capacity),
})

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [recruitments, setRecruitments] = useState<Recruitment[]>(initialRecruitments)
  const [profile, setProfileState] = useState<Profile>(() => load('profile', EMPTY_PROFILE))
  const [organizedIds, setOrganizedIds] = useState<string[]>(() => load('organizedIds', []))
  const [joinedIds, setJoinedIds] = useState<string[]>(() => load('joinedIds', []))

  useEffect(() => { save('recruitments', recruitments) }, [recruitments])
  useEffect(() => { save('profile', profile) }, [profile])
  useEffect(() => { save('organizedIds', organizedIds) }, [organizedIds])
  useEffect(() => { save('joinedIds', joinedIds) }, [joinedIds])

  // 表示名を変えたら、自分が主催・参加している募集の名前もそろえる
  const setProfile = useCallback(
    (next: Profile) => {
      const oldName = profile.name
      const newName = next.name.trim()
      setProfileState({ ...next, name: newName })
      if (!oldName || oldName === newName) return
      const mine = new Set([...organizedIds, ...joinedIds])
      setRecruitments((list) =>
        list.map((r) =>
          mine.has(r.id)
            ? {
                ...r,
                organizerName: organizedIds.includes(r.id) ? newName : r.organizerName,
                participantNames: r.participantNames.map((n) => (n === oldName ? newName : n)),
              }
            : r,
        ),
      )
    },
    [profile.name, organizedIds, joinedIds],
  )

  const join = useCallback(
    (id: string, asName?: string): Result => {
      const name = (asName ?? profile.name).trim()
      if (!name) return { ok: false, message: '参加するには表示名を入れてください。' }
      const r = recruitments.find((x) => x.id === id)
      if (!r) return { ok: false, message: '募集が見つかりません。' }
      if (!canJoin(r)) return { ok: false, message: 'この募集は満員または受付終了のため参加できません。' }
      if (joinedIds.includes(id) || organizedIds.includes(id))
        return { ok: false, message: 'すでに参加しています。' }
      if (r.participantNames.includes(name))
        return { ok: false, message: `「${name}」という名前の参加者がすでにいます。マイページで表示名を変えてください。` }
      setRecruitments((list) => list.map((x) => (x.id === id ? withCount(x, [...x.participantNames, name]) : x)))
      setJoinedIds((ids) => [...ids, id])
      return { ok: true }
    },
    [profile.name, recruitments, joinedIds, organizedIds],
  )

  const cancel = useCallback(
    (id: string): Result => {
      if (organizedIds.includes(id)) return { ok: false, message: '主催者は参加をキャンセルできません。' }
      if (!joinedIds.includes(id)) return { ok: false, message: 'この募集には参加していません。' }
      const name = profile.name.trim()
      setRecruitments((list) =>
        list.map((x) => {
          if (x.id !== id) return x
          const idx = x.participantNames.lastIndexOf(name)
          const names = idx >= 0 ? x.participantNames.filter((_, i) => i !== idx) : x.participantNames
          return withCount(x, names)
        }),
      )
      setJoinedIds((ids) => ids.filter((x) => x !== id))
      return { ok: true }
    },
    [profile.name, joinedIds, organizedIds],
  )

  const create = useCallback(
    (input: NewRecruitment, organizer?: string): Recruitment => {
      const name = (organizer ?? profile.name).trim()
      const id = `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
      const rec: Recruitment = {
        ...input,
        id,
        organizerName: name,
        participantNames: [name],
        currentParticipants: 1,
        status: judgeStatus(1, input.minParticipants, input.capacity),
      }
      setRecruitments((list) => [rec, ...list]) // 新しい募集は一覧の先頭
      setOrganizedIds((ids) => [id, ...ids])
      return rec
    },
    [profile.name],
  )

  const resetDemo = useCallback(() => {
    setRecruitments(createSampleRecruitments())
    setOrganizedIds([])
    setJoinedIds([])
  }, [])

  const value = useMemo(
    () => ({ recruitments, profile, organizedIds, joinedIds, setProfile, join, cancel, create, resetDemo }),
    [recruitments, profile, organizedIds, joinedIds, setProfile, join, cancel, create, resetDemo],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAppStore(): AppState {
  const v = useContext(Ctx)
  if (!v) throw new Error('AppStoreProvider の外で useAppStore が呼ばれました')
  return v
}
