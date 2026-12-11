// src/pages/RegisterPage.tsx — 最初に開いたときのユーザー登録
import { MapPin, ShieldCheck, UsersRound } from 'lucide-react'
import type { Profile } from '../types'
import { useAppStore } from '../store/AppStore'
import ProfileForm from '../components/ProfileForm'

/** initial があるときは、前の登録に足りない項目（性別など）を埋めてもらう */
export default function RegisterPage({ initial }: { initial: Profile | null }) {
  const { register } = useAppStore()
  return (
    <div className="min-h-dvh bg-chalk">
      <header className="bg-pitch px-4 pb-14 pt-8 text-chalk">
        <div className="mx-auto max-w-xl">
          <p className="font-display text-3xl leading-tight">
            あと<span className="bg-ball px-1 text-pitch">1人</span>で、
            <br />
            試合ができる。
          </p>
          <ul className="mt-5 grid grid-cols-3 gap-2 text-center text-xs font-bold">
            <Point icon={<MapPin size={22} />} text="自分の町だけ" />
            <Point icon={<UsersRound size={22} />} text="そろえば成立" />
            <Point icon={<ShieldCheck size={22} />} text="本名いらず" />
          </ul>
        </div>
      </header>
      <main className="mx-auto -mt-8 max-w-xl px-4 pb-10">
        <div className="rounded-3xl border border-rule bg-paper p-4 shadow-[0_8px_0_-4px_var(--color-rule)] sm:p-6">
          <h1 className="font-display text-xl">{initial ? '登録内容の確認' : 'はじめに登録'}</h1>
          <p className="mb-4 mt-1 text-sm text-muted">
            {initial ? '性別の項目が増えました。選んで保存してください。' : 'パスワードはいりません。この端末で使い続けられます。'}
          </p>
          <ProfileForm initial={initial} submitLabel={initial ? '保存してはじめる' : '登録してはじめる'} onSubmit={register} />
        </div>
      </main>
    </div>
  )
}

function Point({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <li className="flex flex-col items-center gap-1.5 rounded-2xl bg-chalk/10 px-1 py-3">
      <span aria-hidden className="text-ball">{icon}</span>
      {text}
    </li>
  )
}
