import { Link, NavLink } from 'react-router'
import { useAuth } from '../auth/useAuth'

// Active page gets a gold bar under it, like a selected tab in a game menu
function navLinkClass({ isActive }: { isActive: boolean }) {
  return `relative py-1 transition-colors after:absolute after:inset-x-0 after:-bottom-[17px] after:h-0.5 ${
    isActive ? 'text-paper after:bg-trophy' : 'text-muted hover:text-paper'
  }`
}

function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="border-b border-shelf-line/60">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 sm:px-6">
        <Link
          to="/"
          className="mr-2 font-display text-3xl font-extrabold leading-none tracking-tight"
        >
          GameVault
        </Link>

        <NavLink to="/" end className={navLinkClass}>
          Games
        </NavLink>

        {user && (
          <>
            <NavLink to="/backlog" className={navLinkClass}>
              My backlog
            </NavLink>
            <NavLink to="/import" className={navLinkClass}>
              Import
            </NavLink>
          </>
        )}

        <div className="ml-auto flex items-center gap-5 text-sm">
          {user ? (
            <>
              <span className="text-muted">{user.username}</span>
              <button onClick={logout} className="text-muted transition-colors hover:text-paper">
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Log in
              </NavLink>
              <Link
                to="/register"
                className="rounded-md bg-trophy px-3 py-1.5 font-bold text-vault hover:bg-trophy-bright"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
