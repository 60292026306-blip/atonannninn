// worker/api.ts — 共有データの API（Cloudflare Workers + D1）
//
//   GET  /api/recruitments              一覧（自分の主催・参加フラグ付き）
//   POST /api/recruitments              募集を作る
//   POST /api/recruitments/:id/join     参加する
//   POST /api/recruitments/:id/leave    参加をキャンセルする
//   POST /api/recruitments/:id/cancel   募集を中止する（主催者のみ）
//   POST /api/recruitments/:id/report   通報する（3件で自動的に非表示）
//   GET  /api/me                        自分の登録内容（未登録なら 404）
//   POST /api/me                        ユーザー登録・変更（ニックネーム・都道府県・市町村）
//
// 募集は「登録した市町村と同じ」で「性別の条件に合う」ものだけを返す（自分が主催・参加したものは例外）。
// 登録した性別は本人の GET /api/me 以外では返さない。
//
// ログインはないので、端末ごとのランダムID（X-Client-Id）で「自分」を区別する。
// このIDは応答に含めないので、他人のIDを知ることはできない。
import {
  genderAllows, normalizeCity, todayJST, validateRecruitment, validateUser, type RecruitmentInput, type UserInput,
} from '../src/lib/validate'
import type { Gender, GenderRule } from '../src/types'
import { judgeStatus } from '../src/lib/status'

export interface Env {
  DB: D1Database
  ASSETS: Fetcher
}

const REPORT_HIDE_THRESHOLD = 3
const CREATE_LIMIT_PER_DAY = 5
const LIST_DAYS_BACK = 30
const REPORT_REASONS = ['連絡先が書かれている', '不適切な内容', '危険な場所・時間', 'その他']

type Row = {
  id: string; title: string; sport_id: string; date: string; start_time: string; end_time: string
  prefecture: string; city: string; place: string; level: string; min_participants: number; capacity: number
  organizer_name: string; comment: string; cancelled: number; is_sample: number
  gender_rule: string; genderless_ok: number
  names: string; is_organizer: number; is_joined: number
}

const SELECT = `
  SELECT r.id, r.title, r.sport_id, r.date, r.start_time, r.end_time, r.prefecture, r.city, r.place, r.level,
         r.min_participants, r.capacity, r.organizer_name, r.comment, r.cancelled, r.is_sample,
         r.gender_rule, r.genderless_ok,
         (SELECT json_group_array(name) FROM (SELECT name FROM participants p WHERE p.recruitment_id = r.id ORDER BY p.id)) AS names,
         (r.organizer_client = ?1) AS is_organizer,
         EXISTS (SELECT 1 FROM participants p WHERE p.recruitment_id = r.id AND p.client_id = ?1) AS is_joined
  FROM recruitments r`

function toRecruitment(row: Row) {
  const names = JSON.parse(row.names) as string[]
  return {
    id: row.id, title: row.title, sportId: row.sport_id, date: row.date, startTime: row.start_time, endTime: row.end_time,
    prefecture: row.prefecture, city: row.city, place: row.place, level: row.level,
    genderRule: row.gender_rule, genderlessOk: !!row.genderless_ok,
    minParticipants: row.min_participants, capacity: row.capacity, organizerName: row.organizer_name, comment: row.comment,
    participantNames: names, currentParticipants: names.length,
    status: row.cancelled ? 'cancelled' : judgeStatus(names.length, row.min_participants, row.capacity),
    isSample: !!row.is_sample, isOrganizer: !!row.is_organizer, isJoined: !!row.is_joined && !row.is_organizer,
  }
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
const fail = (status: number, message: string) => json({ message }, status)

async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  const text = await req.text()
  if (text.length > 4000) return null
  try {
    const v = JSON.parse(text || '{}')
    return v && typeof v === 'object' ? v : null
  } catch {
    return null
  }
}

type User = { name: string; prefecture: string; city: string; gender: string; favorite_sport_id: string; level: string }

const toUser = (u: User) => ({
  name: u.name, prefecture: u.prefecture, city: u.city, gender: u.gender,
  favoriteSportIds: u.favorite_sport_id ? u.favorite_sport_id.split(',') : [], level: u.level,
})

/** 性別の条件に合うか（?5 登録した性別）。src/lib/validate.ts の genderAllows と同じ判定 */
const GENDER_OK = `(r.gender_rule = 'any' OR r.gender_rule = ?5 OR (?5 = 'genderless' AND r.genderless_ok = 1))`

/** 見てよい募集：同じ市町村で性別の条件に合うもの、または自分が主催・参加しているもの（?1 端末ID, ?3 都道府県, ?4 市町村） */
const VISIBLE = `r.hidden = 0 AND ((r.prefecture = ?3 AND r.city = ?4 AND ${GENDER_OK}) OR r.organizer_client = ?1
  OR EXISTS (SELECT 1 FROM participants p WHERE p.recruitment_id = r.id AND p.client_id = ?1))`

async function getOne(db: D1Database, id: string, client: string, u: User) {
  const row = await db
    .prepare(`${SELECT} WHERE r.id = ?2 AND ${VISIBLE}`)
    .bind(client, id, u.prefecture, u.city, u.gender)
    .first<Row>()
  return row ? toRecruitment(row) : null
}

/** path は /api/ より後ろ（例: recruitments/abc/join） */
export async function handleApi(request: Request, env: Env, path: string): Promise<Response> {
  const method = request.method
  const client = request.headers.get('x-client-id') ?? ''
  if (!/^[0-9a-f-]{36}$/i.test(client)) return fail(400, '端末IDがありません。ページを再読み込みしてください。')
  const db = env.DB
  const now = new Date().toISOString()
  const today = todayJST()

  try {
    const user = await db
      .prepare(`SELECT name, prefecture, city, gender, favorite_sport_id, level FROM users WHERE client_id = ?`)
      .bind(client)
      .first<User>()

    // 自分の登録内容
    if (method === 'GET' && path === 'me') {
      return user ? json(toUser(user)) : json({ code: 'NOT_REGISTERED', message: 'ユーザー登録をしてください。' }, 404)
    }

    // 登録・変更（ニックネームを変えたら、主催・参加している募集の表示名もそろえる）
    if (method === 'POST' && path === 'me') {
      const body = await readBody(request)
      if (!body) return fail(400, '送信内容を読み取れませんでした。')
      const input = body as unknown as UserInput
      const errors = validateUser(input)
      if (errors.length) return json({ message: errors[0], errors }, 400)
      const next: User = {
        name: input.name.trim(), prefecture: input.prefecture, city: normalizeCity(input.city), gender: input.gender,
        favorite_sport_id: [...new Set(input.favoriteSportIds)].join(','), level: input.level || '',
      }
      await db.batch([
        db
          .prepare(
            `INSERT INTO users (client_id, name, prefecture, city, favorite_sport_id, level, created_at, updated_at, gender)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7, ?8)
             ON CONFLICT (client_id) DO UPDATE SET name = ?2, prefecture = ?3, city = ?4,
               favorite_sport_id = ?5, level = ?6, updated_at = ?7, gender = ?8`,
          )
          .bind(client, next.name, next.prefecture, next.city, next.favorite_sport_id, next.level, now, next.gender),
        db.prepare(`UPDATE participants SET name = ? WHERE client_id = ?`).bind(next.name, client),
        db.prepare(`UPDATE recruitments SET organizer_name = ? WHERE organizer_client = ?`).bind(next.name, client),
      ])
      return json(toUser(next))
    }

    // ここから先は登録が必要（性別が未回答の古い登録も、選び直してもらう）
    if (!user || !user.gender) return json({ code: 'NOT_REGISTERED', message: 'ユーザー登録をしてください。' }, 403)

    // 一覧（同じ市町村の募集＋自分の募集）
    if (method === 'GET' && path === 'recruitments') {
      const since = todayJST(new Date(Date.now() - LIST_DAYS_BACK * 86400_000))
      const { results } = await db
        .prepare(`${SELECT} WHERE ${VISIBLE} AND (r.date >= ?2 OR r.organizer_client = ?1) ORDER BY r.date, r.start_time LIMIT 500`)
        .bind(client, since, user.prefecture, user.city, user.gender)
        .all<Row>()
      return json(results.map(toRecruitment))
    }

    // 作成（地域と主催者名は登録内容を使う）
    if (method === 'POST' && path === 'recruitments') {
      const body = await readBody(request)
      if (!body) return fail(400, '送信内容を読み取れませんでした。')
      const input = { ...(body as unknown as RecruitmentInput), prefecture: user.prefecture, city: user.city }
      const errors = validateRecruitment(input, today)
      if (errors.length) return json({ message: errors[0], errors }, 400)
      // 主催者も参加者の1人なので、自分が入れない条件では募集できない
      if (!genderAllows(input.genderRule, input.genderlessOk, user.gender as Gender))
        return fail(400, '自分が参加できない条件では募集できません。参加できる人を選び直してください。')

      const recent = await db
        .prepare(`SELECT COUNT(*) AS n FROM recruitments WHERE organizer_client = ? AND created_at > ?`)
        .bind(client, new Date(Date.now() - 86400_000).toISOString())
        .first<{ n: number }>()
      if ((recent?.n ?? 0) >= CREATE_LIMIT_PER_DAY)
        return fail(429, `募集は1日${CREATE_LIMIT_PER_DAY}件までです。時間をおいてください。`)

      const id = `r-${crypto.randomUUID().slice(0, 13)}`
      await db.batch([
        db
          .prepare(
            `INSERT INTO recruitments (id, title, sport_id, date, start_time, end_time, prefecture, city, place, level,
               min_participants, capacity, organizer_name, organizer_client, comment, created_at, gender_rule, genderless_ok)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .bind(
            id, input.title.trim(), input.sportId, input.date, input.startTime, input.endTime || '',
            user.prefecture, user.city, input.place.trim(), input.level,
            input.minParticipants, input.capacity, user.name, client, (input.comment || '').trim(), now,
            input.genderRule as GenderRule, input.genderRule === 'any' || input.genderlessOk ? 1 : 0,
          ),
        db
          .prepare(`INSERT INTO participants (recruitment_id, client_id, name, joined_at) VALUES (?, ?, ?, ?)`)
          .bind(id, client, user.name, now),
      ])
      return json(await getOne(db, id, client, user), 201)
    }

    const m = path.match(/^recruitments\/([\w-]{1,40})\/(join|leave|cancel|report)$/)
    if (method === 'POST' && m) {
      const [, id, action] = m
      const r = await getOne(db, id, client, user)
      if (!r) return fail(404, '募集が見つかりません。')
      const body = (await readBody(request)) ?? {}

      if (action === 'join') {
        if (r.isOrganizer || r.isJoined) return fail(409, 'すでに参加しています。')
        if (!genderAllows(r.genderRule as GenderRule, r.genderlessOk, user.gender as Gender))
          return fail(403, 'この募集の参加条件（性別）に合わないため参加できません。')
        if (r.participantNames.includes(user.name))
          return fail(409, `「${user.name}」という名前の参加者がすでにいます。マイページでニックネームを変えてください。`)
        // 定員チェックと追加を1つのSQLで行い、同時に押されても定員を超えないようにする
        const res = await db
          .prepare(
            `INSERT INTO participants (recruitment_id, client_id, name, joined_at)
             SELECT r.id, ?1, ?2, ?3 FROM recruitments r
             WHERE r.id = ?4 AND r.cancelled = 0 AND r.hidden = 0 AND r.date >= ?5
               AND r.prefecture = ?6 AND r.city = ?7
               AND (r.gender_rule = 'any' OR r.gender_rule = ?8 OR (?8 = 'genderless' AND r.genderless_ok = 1))
               AND (SELECT COUNT(*) FROM participants p WHERE p.recruitment_id = r.id) < r.capacity
             ON CONFLICT DO NOTHING`,
          )
          .bind(client, user.name, now, id, today, user.prefecture, user.city, user.gender)
          .run()
        if (!res.meta.changes) return fail(409, 'この募集は満員・受付終了、または別の市町村のため参加できません。')
      }

      if (action === 'leave') {
        if (r.isOrganizer) return fail(400, '主催者は参加をキャンセルできません。募集を中止してください。')
        if (!r.isJoined) return fail(400, 'この募集には参加していません。')
        await db.prepare(`DELETE FROM participants WHERE recruitment_id = ? AND client_id = ?`).bind(id, client).run()
      }

      if (action === 'cancel') {
        if (!r.isOrganizer) return fail(403, '募集を中止できるのは主催者だけです。')
        await db.prepare(`UPDATE recruitments SET cancelled = 1 WHERE id = ?`).bind(id).run()
      }

      if (action === 'report') {
        const reason = REPORT_REASONS.includes(body.reason as string) ? (body.reason as string) : 'その他'
        await db
          .prepare(`INSERT INTO reports (recruitment_id, client_id, reason, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING`)
          .bind(id, client, reason, now)
          .run()
        await db
          .prepare(`UPDATE recruitments SET hidden = 1 WHERE id = ? AND (SELECT COUNT(*) FROM reports WHERE recruitment_id = ?) >= ?`)
          .bind(id, id, REPORT_HIDE_THRESHOLD)
          .run()
        return json({ ok: true })
      }

      return json(await getOne(db, id, client, user))
    }

    return fail(404, 'API が見つかりません。')
  } catch (e) {
    console.error(e)
    return fail(500, 'サーバーでエラーが起きました。時間をおいてもう一度お試しください。')
  }
}
