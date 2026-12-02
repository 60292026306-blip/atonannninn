// src/lib/api.ts — 共有データ API の呼び出し
import type { Recruitment } from '../types'
import type { RecruitmentInput } from './validate'
import { load, save } from './storage'

/** 端末ごとのランダムID（ログインの代わり。localStorage に保存） */
export function clientId(): string {
  let id = load<string>('clientId', '')
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    id = crypto.randomUUID()
    save('clientId', id)
  }
  return id
}

export class ApiError extends Error {}

async function call<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers: { 'content-type': 'application/json', 'x-client-id': clientId() },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('通信できませんでした。電波の良いところでもう一度お試しください。')
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(data?.message ?? `エラーが起きました（${res.status}）`)
  return data as T
}

export const api = {
  list: () => call<Recruitment[]>('GET', 'recruitments'),
  create: (input: RecruitmentInput & { organizerName: string }) => call<Recruitment>('POST', 'recruitments', input),
  join: (id: string, name: string) => call<Recruitment>('POST', `recruitments/${id}/join`, { name }),
  leave: (id: string) => call<Recruitment>('POST', `recruitments/${id}/leave`),
  cancel: (id: string) => call<Recruitment>('POST', `recruitments/${id}/cancel`),
  report: (id: string, reason: string) => call<{ ok: true }>('POST', `recruitments/${id}/report`, { reason }),
  rename: (name: string) => call<{ ok: true }>('POST', 'me/name', { name }),
}
