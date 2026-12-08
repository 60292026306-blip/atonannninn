// src/components/Layout.tsx — 共通レイアウト（PCは上部、スマホは下部にアイコンのナビ）
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { CirclePlus, House, MapPin, Search, UserRound } from 'lucide-react'
import { useAppStore } from '../store/AppStore'

const NAV = [
  { to: '/', label: 'ホーム', icon: House, end: true },
  { to: '/search', label: '探す', icon: Search, end: false },
  { to: '/new', label: '募集する', icon: CirclePlus, end: false },
  { to: '/me', label: 'マイページ', icon: UserRound, end: false },
]

export default function Layout() {
  const { pathname } = useLocation()
  const { profile } = useAppStore()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-dvh pb-20 sm:pb-0">
      <header className="sticky top-0 z-20 border-b border-pitch-soft bg-pitch text-chalk">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
          <NavLink to="/" className="font-display text-xl tracking-wide">あと何人？</NavLink>
          <div className="flex items-center gap-2">
            {profile && (
              <Link
                to="/me"
                title="登録した市町村（マイページで変更）"
                className="inline-flex max-w-[11rem] items-center gap-1 rounded-full bg-chalk/10 px-3 py-1 text-sm font-bold"
              >
                <MapPin aria-hidden size={15} className="shrink-0 text-ball" />
                <span className="sr-only">あなたの地域：</span>
                <span className="truncate">{profile.city}</span>
              </Link>
            )}
            <nav aria-label="メイン" className="hidden gap-1 sm:flex">
              {NAV.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold ${isActive ? 'bg-ball text-pitch' : 'text-chalk/85 hover:text-chalk'}`
                  }
                >
                  <n.icon aria-hidden size={16} strokeWidth={2.4} />
                  {n.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5">
        <Outlet />
      </main>

      <nav
        aria-label="メイン"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
      >
        <ul className="grid grid-cols-4">
          {NAV.map((n) => (
            <li key={n.to}>
              <NavLink
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-0.5 py-1.5 text-[11px] font-bold ${isActive ? 'text-pitch' : 'text-muted'}`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      aria-hidden
                      className={`grid h-8 w-12 place-items-center rounded-full transition ${isActive ? 'bg-ball' : ''}`}
                    >
                      <n.icon size={22} strokeWidth={isActive ? 2.6 : 2} />
                    </span>
                    {n.label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
