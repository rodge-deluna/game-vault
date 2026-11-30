import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError, apiFetch } from '../api'
import GameArt from '../components/GameArt'
import type { ExternalGame, Game } from '../types'
import { errorClass, inputClass, linkClass, primaryButtonClass, secondaryButtonClass } from '../ui'

// Import progress for each RAWG result, keyed by externalId
type ImportState =
  | { state: 'importing' }
  | { state: 'imported'; gameId: number }
  | { state: 'exists'; gameId: number }
  | { state: 'error'; message: string }

// The API's 409 body for an already-imported game: { message, gameId }
function existingGameId(err: unknown): number | null {
  if (!(err instanceof ApiError) || err.status !== 409) return null
  const gameId = (err.body as { gameId?: unknown } | null)?.gameId
  return typeof gameId === 'number' ? gameId : null
}

function ImportPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ExternalGame[] | null>(null)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imports, setImports] = useState<Record<number, ImportState>>({})

  // Searches only on submit (not on every keystroke) since each search
  // calls the RAWG API, which has a request quota
  async function handleSearch(e: FormEvent) {
    e.preventDefault()
    if (!query.trim()) return

    setSearching(true)
    setError(null)

    try {
      const params = new URLSearchParams({ search: query.trim() })
      setResults(await apiFetch<ExternalGame[]>(`/external-games?${params}`))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSearching(false)
    }
  }

  async function importGame(externalId: number) {
    setImports((current) => ({ ...current, [externalId]: { state: 'importing' } }))

    let result: ImportState
    try {
      const game = await apiFetch<Game>(`/external-games/${externalId}/import`, { method: 'POST' })
      result = { state: 'imported', gameId: game.id }
    } catch (err) {
      const existingId = existingGameId(err)
      result =
        existingId !== null
          ? { state: 'exists', gameId: existingId }
          : { state: 'error', message: (err as Error).message }
    }

    setImports((current) => ({ ...current, [externalId]: result }))
  }

  return (
    <section className="max-w-3xl">
      <h2 className="text-4xl font-bold sm:text-5xl">Import games</h2>
      <p className="mb-8 mt-3 text-muted">
        Search the RAWG database and add games to GameVault so anyone can track and review them.
      </p>

      <form onSubmit={handleSearch} className="mb-8 flex gap-2">
        <label className="flex-1">
          <span className="sr-only">Game title</span>
          <input
            type="search"
            placeholder="Game title, e.g. Hollow Knight"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={inputClass}
          />
        </label>
        <button type="submit" disabled={searching} className={primaryButtonClass}>
          {searching ? 'Searching...' : 'Search RAWG'}
        </button>
      </form>

      {error && <p className={`${errorClass} mb-4`}>{error}</p>}

      {results && results.length === 0 && (
        <p className="text-muted">RAWG has no games with that title. Check the spelling.</p>
      )}

      <ul className="divide-y divide-shelf-line/60">
        {results?.map((game) => {
          const importState = imports[game.externalId]
          const year = game.releaseDate?.slice(0, 4)

          return (
            <li key={game.externalId} className="flex items-center gap-4 py-3">
              <GameArt
                title={game.title}
                src={game.backgroundImage}
                className="h-16 w-28 shrink-0 rounded text-xl"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-semibold leading-snug">
                  {game.title}
                </p>
                <p className="flex gap-4 truncate text-sm text-muted">
                  {year && <span>{year}</span>}
                  {game.genres.length > 0 && (
                    <span className="truncate">{game.genres.join(', ')}</span>
                  )}
                </p>
              </div>

              <div className="shrink-0 text-right text-sm">
                {importState?.state === 'imported' ? (
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="text-playing">Imported</span>
                    <Link to={`/games/${importState.gameId}`} className={linkClass}>
                      View game
                    </Link>
                  </div>
                ) : importState?.state === 'exists' ? (
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="text-muted">Already in GameVault</span>
                    <Link to={`/games/${importState.gameId}`} className={linkClass}>
                      View game
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col items-end gap-1">
                    <button
                      onClick={() => importGame(game.externalId)}
                      disabled={importState?.state === 'importing'}
                      className={secondaryButtonClass}
                    >
                      {importState?.state === 'importing' ? 'Importing...' : 'Import'}
                    </button>
                    {importState?.state === 'error' && (
                      <span className={errorClass}>{importState.message}</span>
                    )}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default ImportPage
