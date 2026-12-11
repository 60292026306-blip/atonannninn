# あと何人？ — 運動マッチング

地域の中で、競技ごとに必要な人数がそろうまで仲間を募集できる Web アプリです。
全国情報教育コンテスト応募作品。

- 公開URL: https://undo-matching-app.6029-2026-306.workers.dev
- 画面: React + TypeScript + Vite + Tailwind CSS
- 配信: Cloudflare Workers（`worker/index.ts`。画面は `dist/`、`/api/*` は `worker/api.ts`）
- データ: Cloudflare D1（共有DB）
- 初回にユーザー登録（ニックネーム・都道府県・市町村・性別。好きな種目とレベルは任意）。パスワードはなく、端末ごとのランダムIDにひもづけます。性別は本人以外には表示しません。
- 見える募集は登録した市町村のものだけです（サーバー側で絞り込み）。
- 募集ごとに参加できる人（だれでも／女性／男性。女性・男性ではジェンダーレスの人の歓迎も選べる）を決められます。
- 市町村の一覧は [Geolonia japanese-addresses](https://github.com/geolonia/japanese-addresses)（CC BY 4.0）をもとに作成しています。

## 開発

```bash
npm install
npm run db:migrate:local   # 手元のDBを作る（初回）
npm run seed:local         # サンプル募集を入れる
npm run build
npm run dev:api            # ビルドして http://localhost:8788（画面＋API、wrangler dev）
npm run dev                # 画面だけ HMR で開発する場合（/api は 8788 へ転送）
```

## デプロイ

```bash
npm run db:migrate:remote  # スキーマを変えたときだけ
npm run deploy             # ビルドして wrangler deploy
npm run seed:remote        # サンプル募集の日付を新しくしたいとき（古いサンプルへの参加は消える）
```

## 運用メモ

- 通報が3件集まった募集は自動で非表示になります（`hidden = 1`）。
- 不適切な募集を手動で消す例:
  `npx wrangler d1 execute undo-matching-db --remote --command "UPDATE recruitments SET hidden = 1 WHERE id = '...'"`
