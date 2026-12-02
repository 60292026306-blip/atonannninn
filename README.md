# あと何人？ — 運動マッチング

地域の中で、競技ごとに必要な人数がそろうまで仲間を募集できる Web アプリです。
全国情報教育コンテスト応募作品。

- 公開URL: https://undo-matching-app.pages.dev
- 技術: React + TypeScript + Vite + Tailwind CSS
- データ保存: ブラウザの localStorage のみ（デモ版。端末間でデータは共有されません）

## 開発

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ に出力
```

## デプロイ（Cloudflare Pages）

```bash
npx wrangler pages deploy dist --project-name undo-matching-app --branch main
```
