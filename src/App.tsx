// src/App.tsx — ルーティング
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AppStoreProvider } from './store/AppStore'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import SearchPage from './pages/SearchPage'
import DetailPage from './pages/DetailPage'
import CreatePage from './pages/CreatePage'
import MyPage from './pages/MyPage'

export default function App() {
  return (
    <AppStoreProvider>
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
    </AppStoreProvider>
  )
}
