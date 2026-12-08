// src/components/IssueData.tsx — 課題データと出典（F8）
export default function IssueData() {
  return (
    <section aria-labelledby="issue-h" className="rounded-2xl bg-pitch p-4 text-chalk sm:p-5">
      <h2 id="issue-h" className="text-xs font-bold tracking-widest text-ball">なぜ「仲間集め」？</h2>

      <div className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3">
        <p className="font-num text-5xl font-bold leading-none text-ball">77.4<span className="text-2xl">%</span></p>
        <p className="text-sm">が運動不足を感じている</p>

        <div className="col-span-2 space-y-1.5">
          <Bar label="週1日以上 運動したい" value={66.6} tone="bg-chalk" />
          <Bar label="実際にしている" value={52.5} tone="bg-ball" />
        </div>
      </div>

      <p className="mt-3 border-t border-chalk/20 pt-2 text-[11px] leading-relaxed text-chalk/70">
        出典：スポーツ庁 令和6年度「スポーツの実施状況等に関する世論調査」（2025年3月公表、全国18〜79歳 40,000人。実施率・実施希望率は20歳以上）
      </p>
    </section>
  )
}

function Bar({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span>{label}</span>
        <span className="font-num text-base font-bold">{value}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-chalk/15">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}
