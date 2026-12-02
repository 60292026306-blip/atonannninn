-- migrations/0001_init.sql — 共有データベース（Cloudflare D1）
-- client_id は端末ごとのランダムID。画面やAPIの応答には出さない。

CREATE TABLE recruitments (
  id               TEXT PRIMARY KEY,
  title            TEXT NOT NULL,
  sport_id         TEXT NOT NULL,
  date             TEXT NOT NULL,          -- YYYY-MM-DD
  start_time       TEXT NOT NULL,          -- HH:mm
  end_time         TEXT NOT NULL DEFAULT '',
  prefecture       TEXT NOT NULL,
  city             TEXT NOT NULL,
  place            TEXT NOT NULL,
  level            TEXT NOT NULL,
  min_participants INTEGER NOT NULL,
  capacity         INTEGER NOT NULL,
  organizer_name   TEXT NOT NULL,
  organizer_client TEXT NOT NULL,
  comment          TEXT NOT NULL DEFAULT '',
  cancelled        INTEGER NOT NULL DEFAULT 0,  -- 主催者が中止
  hidden           INTEGER NOT NULL DEFAULT 0,  -- 通報が一定数で非表示
  is_sample        INTEGER NOT NULL DEFAULT 0,  -- 動作確認用サンプル
  created_at       TEXT NOT NULL
);
CREATE INDEX idx_recruitments_date ON recruitments (date, start_time);
CREATE INDEX idx_recruitments_organizer ON recruitments (organizer_client, created_at);

CREATE TABLE participants (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,  -- 参加順
  recruitment_id TEXT NOT NULL REFERENCES recruitments(id) ON DELETE CASCADE,
  client_id      TEXT NOT NULL,
  name           TEXT NOT NULL,
  joined_at      TEXT NOT NULL,
  UNIQUE (recruitment_id, client_id)
);
CREATE INDEX idx_participants_client ON participants (client_id);

CREATE TABLE reports (
  recruitment_id TEXT NOT NULL REFERENCES recruitments(id) ON DELETE CASCADE,
  client_id      TEXT NOT NULL,
  reason         TEXT NOT NULL,
  created_at     TEXT NOT NULL,
  PRIMARY KEY (recruitment_id, client_id)
);
