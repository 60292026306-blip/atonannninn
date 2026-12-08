-- migrations/0002_users.sql — ユーザー登録（端末ごと。パスワードは持たない）
-- 登録した市町村と同じ募集だけが見える。

CREATE TABLE users (
  client_id         TEXT PRIMARY KEY,   -- 端末ID（画面・APIの応答には出さない）
  name              TEXT NOT NULL,      -- ニックネーム
  prefecture        TEXT NOT NULL,
  city              TEXT NOT NULL,
  favorite_sport_id TEXT NOT NULL DEFAULT '',
  level             TEXT NOT NULL DEFAULT '',
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL
);

CREATE INDEX idx_recruitments_region ON recruitments (prefecture, city, date);
