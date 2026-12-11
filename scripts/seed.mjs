// scripts/seed.mjs — サンプル募集を D1 に入れ直す（古いサンプルと、それへの参加・通報は消える）
//   npm run seed:local   … 手元の開発用DB
//   npm run seed:remote  … 本番DB（コンテスト審査前などに日付を新しくしたいとき）
import { writeFileSync, mkdirSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { SEEDS } from './seed-data.mjs'

const target = process.argv[2] === '--remote' ? '--remote' : '--local'
const jst = (days) => new Date(Date.now() + 9 * 3600_000 + days * 86400_000).toISOString().slice(0, 10)
const q = (v) => (typeof v === 'number' ? String(v) : `'${String(v).replaceAll("'", "''")}'`)
const now = new Date().toISOString()

const sql = [
  `DELETE FROM participants WHERE recruitment_id IN (SELECT id FROM recruitments WHERE is_sample = 1);`,
  `DELETE FROM reports WHERE recruitment_id IN (SELECT id FROM recruitments WHERE is_sample = 1);`,
  `DELETE FROM recruitments WHERE is_sample = 1;`,
]
for (const s of SEEDS) {
  // サンプルの端末IDは本物の形式（UUID）と違うので、APIからなりすませない
  const owner = `sample:${s.id}:0`
  sql.push(
    `INSERT INTO recruitments (id, title, sport_id, date, start_time, end_time, prefecture, city, place, level, min_participants, capacity, organizer_name, organizer_client, comment, is_sample, created_at, gender_rule, genderless_ok) VALUES (${[
      s.id, s.title, s.sportId, jst(s.daysFromToday), s.startTime, s.endTime, s.prefecture, s.city, s.place, s.level,
      s.minParticipants, s.capacity, s.organizerName, owner, s.comment, 1, now,
      s.genderRule ?? 'any', s.genderlessOk === false ? 0 : 1,
    ].map(q).join(', ')});`,
  )
  s.participantNames.forEach((name, i) => {
    sql.push(
      `INSERT INTO participants (recruitment_id, client_id, name, joined_at) VALUES (${[s.id, i === 0 ? owner : `sample:${s.id}:${i}`, name, now].map(q).join(', ')});`,
    )
  })
}

mkdirSync('.wrangler', { recursive: true })
writeFileSync('.wrangler/seed.sql', sql.join('\n'))
execSync(`npx wrangler d1 execute undo-matching-db ${target} --file .wrangler/seed.sql`, { stdio: 'inherit' })
