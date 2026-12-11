// src/data/master.ts — レベル・状態・都道府県の表示名
import type { Gender, GenderRule, Level, Status } from '../types'

export const LEVELS: { id: Level; label: string }[] = [
  { id: 'beginner', label: '初心者歓迎' },
  { id: 'enjoy', label: 'エンジョイ' },
  { id: 'experienced', label: '経験者向け' },
  { id: 'competitive', label: '競技志向' },
]
export const levelLabel = (l: Level) => LEVELS.find((x) => x.id === l)?.label ?? l

/** 登録する性別（本人以外には表示しない） */
export const GENDERS: { id: Gender; label: string }[] = [
  { id: 'female', label: '女性' },
  { id: 'male', label: '男性' },
  { id: 'genderless', label: 'ジェンダーレス' },
]

/** 募集の対象 */
export const GENDER_RULES: { id: GenderRule; label: string }[] = [
  { id: 'any', label: 'だれでも' },
  { id: 'female', label: '女性' },
  { id: 'male', label: '男性' },
]

/** 「女性＋ジェンダーレス」のような短い表示。だれでもなら null */
export function genderRuleLabel(rule: GenderRule, genderlessOk: boolean): string | null {
  if (rule === 'any') return null
  const base = rule === 'female' ? '女性' : '男性'
  return genderlessOk ? `${base}＋ジェンダーレス` : `${base}のみ`
}

export const STATUS_LABEL: Record<Status, string> = {
  recruiting: '募集中',
  matched: '成立',
  full: '満員',
  cancelled: '中止',
  finished: '開催済み',
}

export const PREFECTURES = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
  '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
  '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
  '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
  '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
  '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県',
]
