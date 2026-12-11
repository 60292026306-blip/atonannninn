// src/App.tsx — ルーティング
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AppStoreProvider, useAppStore } from './store/AppStore'
import RegisterPage from './pages/RegisterPage'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import SearchPage from './pages/SearchPage'
import DetailPage from './pages/DetailPage'
import CreatePage from './pages/CreatePage'
import MyPage from './pages/MyPage'

export default function App() {
  return (
    <AppStoreProvider>
      <Gate>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="r/:id" element={<DetailPage />} />
            <Route path="new" element={<CreatePage />} />
            <Route path="me" element={<MyPage />} />
            <Route
              path="*"
              element={
                <div className="py-10 text-center">
                  <p className="font-bold">ページが見つかりません。</p>
                  <Link to="/" className="mt-3 inline-block font-bold text-court underline">ホームに戻る</Link>
                </div>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
      </Gate>
    </AppStoreProvider>
  )
}

/** 登録の確認が済むまで画面を出さない。未登録なら登録画面だけを出す */
function Gate({ children }: { children: React.ReactNode }) {
  const { auth, profile, retry } = useAppStore()
  if (auth === 'none') return <RegisterPage initial={profile} />
  if (auth === 'offline' && !profile) {
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div>
          <p aria-hidden className="text-5xl">📡</p>
          <p className="mt-3 font-bold">サーバーにつながりません</p>
          <p className="mt-1 text-sm text-muted">電波の良いところで、もう一度お試しください。</p>
          <button type="button" onClick={retry} className="mt-4 rounded-full bg-court px-5 py-2 font-bold text-white">再読み込み</button>
        </div>
      </div>
    )
  }
  if (auth === 'checking' && !profile) {
    return <div className="grid min-h-dvh place-items-center font-display text-2xl text-pitch/40">あと何人？</div>
  }
  return <>{children}</>
}
