// src/lib/storage.ts — localStorage の読み書き（失敗しても画面は動くようにする）
const PREFIX = 'undo-matching:v1:'

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // 容量超過やプライベートモードでは保存できないが、表示は続ける
  }
}

export function has(key: string): boolean {
  try {
    return localStorage.getItem(PREFIX + key) !== null
  } catch {
    return false
  }
}
