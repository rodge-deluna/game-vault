import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { apiFetch } from '../api'
import GameArt from '../components/GameArt'
import StatusPicker from '../components/StatusPicker'
import { STATUSES, STATUS_LABELS, type BacklogEntryWithGame, type Status } from '../types'
import { dangerButtonClass, errorClass, linkClass, statusBgClass } from '../ui'

function BacklogPage() {
  const [entries, setEntries] = useState<BacklogEntryWithGame[] | null>(null)
  const [filter, setFilter] = useState<Status | 'ALL'>('ALL')
  const [error, setError] = useState<string | null>(null)
  // The game whose row has a request in progress; its controls are disabled
  // so a double-click can't send the same request twice
  const [pendingGameId, setPendingGameId] = useState<number | null>(null)

  useEffect(() => {
    let ignore = false

    apiFetch<BacklogEntryWithGame[]>('/users/me/backlog')
      .then((data) => {
        if (!ignore) setEntries(data)
      })
      .catch((err: Error) => {
        if (!ignore) setError(err.message)
      })

    return () => {
      ignore = true
    }
  }, [])

  // Here we update local state from the response instead of refetching:
  // the list is the only thing on the page that changes.
  async function changeStatus(gameId: number, status: Status) {
    setError(null)
    setPendingGameId(gameId)
    try {
      await apiFetch(`/games/${gameId}/backlog`, { method: 'PATCH', body: { status } })
      setEntries((current) =>
        current?.map((entry) => (entry.gameId === gameId ? { ...entry, status } : entry)) ??
        null,
      )
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setPendingGameId(null)
    }
  }

  async function remove(gameId: number) {
    setError(null)
    setPendingGameId(gameId)
    try {
      await apiFetch(`/games/${gameId}/backlog`, { method: 'DELETE' })
      setEntries((current) => current?.filter((entry) => entry.gameId !== gameId) ?? null)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setPendingGameId(null)
    }
  }

  if (!entries) {
    return error ? (
      <p className={errorClass}>Could not load backlog: {error}</p>
    ) : (
      <p className="text-muted">Loading backlog...</p>
    )
  }

  const visible = filter === 'ALL' ? entries : entries.filter((entry) => entry.status === filter)

  return (
    <section>
      <h2 className="mb-8 text-4xl font-bold sm:text-5xl">My backlog</h2>

      {/* Filter tabs double as a count of each status */}
      <div role="tablist" aria-label="Filter by status" className="mb-8 flex flex-wrap gap-2">
        {(['ALL', ...STATUSES] as const).map((value) => {
          const count =
            value === 'ALL' ? entries.length : entries.filter((e) => e.status === value).length
          const selected = filter === value

          return (
            <button
              key={value}
              role="tab"
              aria-selected={selected}
              onClick={() => setFilter(value)}
              className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm transition-colors ${
                selected
                  ? 'border-paper bg-paper font-bold text-vault'
                  : 'border-shelf-line text-muted hover:border-muted hover:text-paper'
              }`}
            >
              {value !== 'ALL' && (
                <span aria-hidden className={`size-2 rounded-full ${statusBgClass[value]}`} />
              )}
              {value === 'ALL' ? 'All' : STATUS_LABELS[value]}
              <span className={selected ? 'text-vault/70' : 'text-muted/70'}>{count}</span>
            </button>
          )
        })}
      </div>

      {error && <p className={`${errorClass} mb-4`}>{error}</p>}

      {entries.length === 0 ? (
        <p className="text-muted">
          Nothing tracked yet.{' '}
          <Link to="/" className={linkClass}>
            Browse games
          </Link>{' '}
          and use Add to backlog on any game.
        </p>
      ) : visible.length === 0 ? (
        <p className="text-muted">No games are marked {STATUS_LABELS[filter as Status]}.</p>
      ) : (
        <ul className="space-y-3">
          {visible.map((entry) => (
            <li
              key={entry.id}
              className="relative flex flex-wrap items-center gap-4 overflow-hidden rounded-md bg-shelf py-3 pl-5 pr-3"
            >
              {/* Edge stripe in the status color, so a scrolled list still reads by status */}
              <span
                aria-hidden
                className={`absolute inset-y-0 left-0 w-1 ${statusBgClass[entry.status]}`}
              />
              <GameArt
                title={entry.game.title}
                src={entry.game.backgroundImage}
                className="h-14 w-20 shrink-0 rounded text-xl"
              />
              <Link
                to={`/games/${entry.gameId}`}
                className="min-w-0 flex-1 font-display text-base font-semibold leading-snug underline-offset-4 hover:underline"
              >
                {entry.game.title}
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <StatusPicker
                  label={`Status for ${entry.game.title}`}
                  value={entry.status}
                  disabled={pendingGameId === entry.gameId}
                  onChange={(status) => changeStatus(entry.gameId, status)}
                />
                <button
                  onClick={() => remove(entry.gameId)}
                  disabled={pendingGameId === entry.gameId}
                  className={dangerButtonClass}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default BacklogPage
