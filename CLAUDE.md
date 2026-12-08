# 運動マッチングアプリ

地域の中で、競技ごとに必要な人数がそろうまで仲間を募集できる運動マッチングWebアプリ。
全国情報教育コンテスト応募作品。詳細仕様は同フォルダの「仕様書_v2_ClaudeCode版.md」を正とする。

## 技術構成（変更しないこと）
- React + TypeScript + Vite + Tailwind CSS
- 募集・参加データは Cloudflare D1（共有DB）に保存し、Worker の API（worker/api.ts）経由で読み書きする（2026-12-02 に localStorage のみから変更。端末内保存ではマッチングが成立しないため）
- localStorage に置くのはプロフィールと端末ID（X-Client-Id）だけ。ログイン認証・外部API・GPS は使わない
- 入力チェックは src/lib/validate.ts を画面とAPIで共有する。端末IDはAPIの応答に含めない
- 表示はすべて日本語、スマホ優先レスポンシブ
- デプロイ先は Cloudflare Workers（静的アセット＋API、設定は wrangler.jsonc）。2026-12-08 に Pages から移行
- デプロイ: npm run deploy（= npm run build && wrangler deploy）。画面は dist/ を配信し、/api/* だけ Worker が処理する

## 実装範囲
- 仕様書 第3章の P0（F1〜F8）を最優先で全部実装する
- P1（F9〜F11）は P0 完了後に着手する
- P2（認証、決済、GPS、施設予約連携など）は作らない

## 守ること
- 状態判定: 現在人数 >= 定員 なら full、>= 成立人数 なら matched、それ以外 recruiting
- 募集カードには必ず「現在人数/定員」「あと○人で成立（または成立！/満員）」「進捗バー」を出す
- サンプルデータに実在の個人名・連絡先を入れない
- 作業の区切りごとに npm run build が通る状態を保つ
