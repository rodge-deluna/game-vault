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
  return (
    <div className="min-h-screen overflow-x-clip">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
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
                <h2 className="text-5xl font-extrabold">Page not found</h2>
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
    </div>
  )
}

export default App
