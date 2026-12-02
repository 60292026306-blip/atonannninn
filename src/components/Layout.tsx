// src/components/Layout.tsx — 共通レイアウト（PCは上部、スマホは下部にナビ）
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'

const NAV = [
  { to: '/', label: 'ホーム', icon: '◎', end: true },
  { to: '/search', label: '探す', icon: '⌕', end: false },
  { to: '/new', label: '募集する', icon: '＋', end: false },
  { to: '/me', label: 'マイページ', icon: '☺', end: false },
]

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-dvh pb-20 sm:pb-0">
      <header className="sticky top-0 z-20 border-b border-pitch-soft bg-pitch text-chalk">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <NavLink to="/" className="flex items-baseline gap-2">
            <span className="font-display text-xl tracking-wide">あと何人？</span>
            <span className="hidden text-xs text-chalk/70 sm:inline">地域の運動マッチング</span>
          </NavLink>
          <nav aria-label="メイン" className="hidden gap-1 sm:flex">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `rounded-full px-4 py-1.5 text-sm font-bold ${isActive ? 'bg-ball text-pitch' : 'text-chalk/85 hover:text-chalk'}`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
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
                  `flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${isActive ? 'text-pitch' : 'text-muted'}`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      aria-hidden
                      className={`grid h-7 w-7 place-items-center rounded-full text-base leading-none ${
                        isActive ? 'bg-ball' : ''
                      }`}
                    >
                      {n.icon}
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
