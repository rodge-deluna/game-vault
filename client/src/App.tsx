import { Link, Route, Routes } from 'react-router'
import Navbar from './components/Navbar'
import RequireAuth from './components/RequireAuth'
import BacklogPage from './pages/BacklogPage'
import GameDetailPage from './pages/GameDetailPage'
import GamesList from './pages/GamesList'
import ImportPage from './pages/ImportPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import { linkClass } from './ui'

function App() {
  // A full-height column whose main area grows, so the footer sits at the
  // bottom of the screen even on short pages.
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 sm:px-6">
        <Routes>
          <Route path="/" element={<GamesList />} />
          <Route path="/games/:id" element={<GameDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/backlog"
            element={
              <RequireAuth>
                <BacklogPage />
              </RequireAuth>
            }
          />
          <Route
            path="/import"
            element={
              <RequireAuth>
                <ImportPage />
              </RequireAuth>
            }
          />
          <Route
            path="*"
            element={
              <section className="py-16">
                <h2 className="text-4xl font-bold">Page not found</h2>
                <p className="mt-3 text-muted">
                  This page doesn&apos;t exist.{' '}
                  <Link to="/" className={linkClass}>
                    Go to all games
                  </Link>
                </p>
              </section>
            }
          />
        </Routes>
      </main>
      {/* RAWG's API terms require crediting them, with a link, wherever their data is shown. */}
      <footer className="border-t border-shelf-line/60">
        <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted sm:px-6">
          Game data and images from{' '}
          <a href="https://rawg.io" target="_blank" rel="noreferrer" className={linkClass}>
            RAWG
          </a>
          . GameVault is not affiliated with RAWG or any game publisher.
        </p>
      </footer>
    </div>
  )
}

export default App
