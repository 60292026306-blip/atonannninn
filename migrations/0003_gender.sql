-- migrations/0003_gender.sql — 性別（登録）と、募集の対象（だれでも／女性／男性）
-- users.gender は本人以外に返さない。'' は未回答（次に開いたときに登録画面で選んでもらう）
-- users.favorite_sport_id は好きな種目をカンマ区切りで持つ（複数選択）

ALTER TABLE users ADD COLUMN gender TEXT NOT NULL DEFAULT '';

ALTER TABLE recruitments ADD COLUMN gender_rule TEXT NOT NULL DEFAULT 'any';     -- any / female / male
ALTER TABLE recruitments ADD COLUMN genderless_ok INTEGER NOT NULL DEFAULT 1;    -- female / male のときジェンダーレスの人も参加できるか
