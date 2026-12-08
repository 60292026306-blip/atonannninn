// worker/index.ts — Cloudflare Workers の入口
// /api/* は API、それ以外は dist/ の画面ファイルを返す（SPA なので未知のURLは index.html）
import { handleApi, type Env } from './api'

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname.startsWith('/api/')) {
      return handleApi(request, env, url.pathname.slice('/api/'.length))
    }
    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<Env>
