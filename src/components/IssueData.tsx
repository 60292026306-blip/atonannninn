// src/components/IssueData.tsx — 課題データと出典（F8）
export default function IssueData() {
  return (
    <section aria-labelledby="issue-h" className="rounded-2xl bg-pitch p-4 text-chalk sm:p-5">
      <h2 id="issue-h" className="text-xs font-bold tracking-widest text-ball">なぜ「仲間集め」なのか</h2>

      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-sm">普段、運動不足を感じる人</p>
          <p className="font-num text-5xl font-bold leading-none text-ball">77.4<span className="text-2xl">%</span></p>
        </div>

        <div>
          <p className="text-sm">週1日以上「運動したい」人と、実際にしている人</p>
          <div className="mt-1.5 space-y-1.5">
            <Bar label="したい" value={66.6} tone="bg-chalk" />
            <Bar label="している" value={52.5} tone="bg-ball" />
          </div>
          <p className="mt-1 text-xs text-chalk/80">したいのにできていない差は 14.1ポイント</p>
        </div>
      </div>

      <p className="mt-4 border-t border-chalk/20 pt-2 text-[11px] leading-relaxed text-chalk/70">
        出典：スポーツ庁 令和6年度「スポーツの実施状況等に関する世論調査」（2025年3月公表、全国18〜79歳 40,000人）。
        実施率・実施希望率は20歳以上。
      </p>
    </section>
  )
}

function Bar({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-14 shrink-0 text-xs">{label}</span>
      <div className="h-3 min-w-0 flex-1 rounded-sm bg-chalk/15">
        <div className={`h-3 rounded-sm ${tone}`} style={{ width: `${value}%` }} />
      </div>
      <span className="w-12 shrink-0 text-right font-num text-lg font-bold leading-none">{value}%</span>
    </div>
  )
}
