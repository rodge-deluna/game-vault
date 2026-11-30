import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { apiFetch } from '../api'
import type { GameWithStats } from '../types'
import GameArt from '../components/GameArt'
import Rating from '../components/Rating'
import { errorClass, inputClass, secondaryButtonClass } from '../ui'

type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

type GamesResponse = {
  data: GameWithStats[]
  pagination: Pagination
}

function GamesList() {
  const [games, setGames] = useState<GameWithStats[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Responses can arrive out of order while typing; ignore any that belong
    // to a search/page the user has already moved past.
    let ignore = false

    // sort=title keeps the order stable between pages
    const params = new URLSearchParams({ sort: 'title', page: String(page) })
    if (search.trim()) params.set('search', search.trim())

    apiFetch<GamesResponse>(`/games?${params}`)
      .then((body) => {
        if (ignore) return
        setGames(body.data)
        setPagination(body.pagination)
        setError(null)
      })
      .catch((err: Error) => {
        if (!ignore) setError(err.message)
      })

    return () => {
      ignore = true
    }
  }, [search, page])

  function handleSearchChange(value: string) {
    setSearch(value)
    setPage(1) // a new search should start from the first page
  }

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-6xl font-extrabold tracking-tight sm:text-7xl">Games</h2>
          {pagination && (
            <p className="mt-2 text-muted">
              {pagination.total} {pagination.total === 1 ? 'game' : 'games'}
              {search.trim() ? ` matching “${search.trim()}”` : ' in the vault'}
            </p>
          )}
        </div>

        <label className="w-full sm:w-80">
          <span className="sr-only">Search games</span>
          <input
            type="search"
            placeholder="Search by title"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      {error && <p className={errorClass}>Could not load games: {error}</p>}

      {!error && games.length === 0 && pagination && (
        <p className="text-muted">
          {search.trim()
            ? 'No games match that search. Try a shorter title.'
            : 'The vault is empty. Log in and use Import to add games from RAWG.'}
        </p>
      )}

      <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {games.map((game) => (
          <li key={game.id}>
            <Link to={`/games/${game.id}`} className="group block rounded-md">
              <div className="overflow-hidden rounded-md bg-shelf">
                <GameArt
                  title={game.title}
                  src={game.backgroundImage}
                  className="aspect-[4/3] w-full"
                />
              </div>
              <p className="mt-3 font-display text-2xl font-bold leading-tight underline-offset-4 group-hover:underline">
                {game.title}
              </p>
              <div className="mt-1 flex items-center justify-between gap-2 text-sm text-muted">
                <span className="truncate">{game.genre ?? 'Unknown genre'}</span>
                {game.averageRating !== null ? (
                  <span className="flex shrink-0 items-center gap-1.5">
                    <Rating value={game.averageRating} />
                    <span className="font-bold text-paper">{game.averageRating.toFixed(1)}</span>
                  </span>
                ) : (
                  <span className="shrink-0">Not rated</span>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {pagination && pagination.totalPages > 1 && (
        <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-4">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className={secondaryButtonClass}
          >
            Previous
          </button>
          <span className="text-sm text-muted">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= pagination.totalPages}
            className={secondaryButtonClass}
          >
            Next
          </button>
        </nav>
      )}
    </section>
  )
}

export default GamesList
