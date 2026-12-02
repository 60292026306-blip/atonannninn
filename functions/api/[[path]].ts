// functions/api/[[path]].ts — 共有データの API（Cloudflare Pages Functions + D1）
//
//   GET  /api/recruitments              一覧（自分の主催・参加フラグ付き）
//   POST /api/recruitments              募集を作る
//   POST /api/recruitments/:id/join     参加する
//   POST /api/recruitments/:id/leave    参加をキャンセルする
//   POST /api/recruitments/:id/cancel   募集を中止する（主催者のみ）
//   POST /api/recruitments/:id/report   通報する（3件で自動的に非表示）
//   POST /api/me/name                   表示名の変更を反映する
//
// ログインはないので、端末ごとのランダムID（X-Client-Id）で「自分」を区別する。
// このIDは応答に含めないので、他人のIDを知ることはできない。
import { todayJST, validateName, validateRecruitment, type RecruitmentInput } from '../../src/lib/validate'
import { judgeStatus } from '../../src/lib/status'

interface Env {
  DB: D1Database
}

const REPORT_HIDE_THRESHOLD = 3
const CREATE_LIMIT_PER_DAY = 5
const LIST_DAYS_BACK = 30
const REPORT_REASONS = ['連絡先が書かれている', '不適切な内容', '危険な場所・時間', 'その他']

type Row = {
  id: string; title: string; sport_id: string; date: string; start_time: string; end_time: string
  prefecture: string; city: string; place: string; level: string; min_participants: number; capacity: number
  organizer_name: string; comment: string; cancelled: number; is_sample: number
  names: string; is_organizer: number; is_joined: number
}

const SELECT = `
  SELECT r.id, r.title, r.sport_id, r.date, r.start_time, r.end_time, r.prefecture, r.city, r.place, r.level,
         r.min_participants, r.capacity, r.organizer_name, r.comment, r.cancelled, r.is_sample,
         (SELECT json_group_array(name) FROM (SELECT name FROM participants p WHERE p.recruitment_id = r.id ORDER BY p.id)) AS names,
         (r.organizer_client = ?1) AS is_organizer,
         EXISTS (SELECT 1 FROM participants p WHERE p.recruitment_id = r.id AND p.client_id = ?1) AS is_joined
  FROM recruitments r`

function toRecruitment(row: Row) {
  const names = JSON.parse(row.names) as string[]
  return {
    id: row.id, title: row.title, sportId: row.sport_id, date: row.date, startTime: row.start_time, endTime: row.end_time,
    prefecture: row.prefecture, city: row.city, place: row.place, level: row.level,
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

async function getOne(db: D1Database, id: string, client: string) {
  const row = await db.prepare(`${SELECT} WHERE r.id = ?2 AND r.hidden = 0`).bind(client, id).first<Row>()
  return row ? toRecruitment(row) : null
}

export const onRequest: PagesFunction<Env> = async ({ request, env, params }) => {
  const path = ((params.path as string[] | undefined) ?? []).join('/')
  const method = request.method
  const client = request.headers.get('x-client-id') ?? ''
  if (!/^[0-9a-f-]{36}$/i.test(client)) return fail(400, '端末IDがありません。ページを再読み込みしてください。')
  const db = env.DB
  const now = new Date().toISOString()
  const today = todayJST()

  try {
    // 一覧
    if (method === 'GET' && path === 'recruitments') {
      const since = todayJST(new Date(Date.now() - LIST_DAYS_BACK * 86400_000))
      const { results } = await db
        .prepare(`${SELECT} WHERE r.hidden = 0 AND (r.date >= ?2 OR r.organizer_client = ?1) ORDER BY r.date, r.start_time LIMIT 500`)
        .bind(client, since)
        .all<Row>()
      return json(results.map(toRecruitment))
    }

    // 作成
    if (method === 'POST' && path === 'recruitments') {
      const body = await readBody(request)
      if (!body) return fail(400, '送信内容を読み取れませんでした。')
      const input = body as unknown as RecruitmentInput & { organizerName: string }
      const errors = validateRecruitment(input, today)
      const nameErr = validateName(input.organizerName)
      if (nameErr) errors.push(nameErr)
      if (errors.length) return json({ message: errors[0], errors }, 400)

      const recent = await db
        .prepare(`SELECT COUNT(*) AS n FROM recruitments WHERE organizer_client = ? AND created_at > ?`)
        .bind(client, new Date(Date.now() - 86400_000).toISOString())
        .first<{ n: number }>()
      if ((recent?.n ?? 0) >= CREATE_LIMIT_PER_DAY)
        return fail(429, `募集は1日${CREATE_LIMIT_PER_DAY}件までです。時間をおいてください。`)

      const id = `r-${crypto.randomUUID().slice(0, 13)}`
      const name = input.organizerName.trim()
      await db.batch([
        db
          .prepare(
            `INSERT INTO recruitments (id, title, sport_id, date, start_time, end_time, prefecture, city, place, level,
               min_participants, capacity, organizer_name, organizer_client, comment, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .bind(
            id, input.title.trim(), input.sportId, input.date, input.startTime, input.endTime || '',
            input.prefecture, input.city.trim(), input.place.trim(), input.level,
            input.minParticipants, input.capacity, name, client, (input.comment || '').trim(), now,
          ),
        db
          .prepare(`INSERT INTO participants (recruitment_id, client_id, name, joined_at) VALUES (?, ?, ?, ?)`)
          .bind(id, client, name, now),
      ])
      return json(await getOne(db, id, client), 201)
    }

    // 表示名の変更
    if (method === 'POST' && path === 'me/name') {
      const body = await readBody(request)
      const err = validateName(body?.name)
      if (err) return fail(400, err)
      const name = (body!.name as string).trim()
      await db.batch([
        db.prepare(`UPDATE participants SET name = ? WHERE client_id = ?`).bind(name, client),
        db.prepare(`UPDATE recruitments SET organizer_name = ? WHERE organizer_client = ?`).bind(name, client),
      ])
      return json({ ok: true })
    }

    const m = path.match(/^recruitments\/([\w-]{1,40})\/(join|leave|cancel|report)$/)
    if (method === 'POST' && m) {
      const [, id, action] = m
      const r = await getOne(db, id, client)
      if (!r) return fail(404, '募集が見つかりません。')
      const body = (await readBody(request)) ?? {}

      if (action === 'join') {
        const err = validateName(body.name)
        if (err) return fail(400, err)
        const name = (body.name as string).trim()
        if (r.isOrganizer || r.isJoined) return fail(409, 'すでに参加しています。')
        if (r.participantNames.includes(name))
          return fail(409, `「${name}」という名前の参加者がすでにいます。マイページで表示名を変えてください。`)
        // 定員チェックと追加を1つのSQLで行い、同時に押されても定員を超えないようにする
        const res = await db
          .prepare(
            `INSERT INTO participants (recruitment_id, client_id, name, joined_at)
             SELECT r.id, ?1, ?2, ?3 FROM recruitments r
             WHERE r.id = ?4 AND r.cancelled = 0 AND r.hidden = 0 AND r.date >= ?5
               AND (SELECT COUNT(*) FROM participants p WHERE p.recruitment_id = r.id) < r.capacity
             ON CONFLICT DO NOTHING`,
          )
          .bind(client, name, now, id, today)
          .run()
        if (!res.meta.changes) return fail(409, 'この募集は満員または受付終了のため参加できません。')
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

      return json(await getOne(db, id, client))
    }

    return fail(404, 'API が見つかりません。')
  } catch (e) {
    console.error(e)
    return fail(500, 'サーバーでエラーが起きました。時間をおいてもう一度お試しください。')
  }
}
