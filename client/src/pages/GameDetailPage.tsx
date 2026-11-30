import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { apiFetch } from '../api'
import { useAuth } from '../auth/useAuth'
import Rating from '../components/Rating'
import ReviewForm from '../components/ReviewForm'
import StatusPicker from '../components/StatusPicker'
import {
  type BacklogEntry,
  type BacklogEntryWithGame,
  type GameWithStats,
  type Review,
} from '../types'
import {
  dangerButtonClass,
  errorClass,
  linkClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../ui'

function GameDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()

  const [game, setGame] = useState<GameWithStats | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [backlogEntry, setBacklogEntry] = useState<BacklogEntry | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [editingReview, setEditingReview] = useState(false)

  // Bumping this re-runs the effect below, reloading everything after a change.
  // Simpler than patching each piece of state by hand, and keeps the average
  // rating in sync with the server.
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let ignore = false

    Promise.all([
      apiFetch<GameWithStats>(`/games/${id}`),
      apiFetch<Review[]>(`/games/${id}/reviews`),
      // The API has no "is this game in my backlog?" endpoint, so fetch the
      // whole backlog and look for it
      user ? apiFetch<BacklogEntryWithGame[]>('/users/me/backlog') : Promise.resolve([]),
    ])
      .then(([gameData, reviewData, backlog]) => {
        if (ignore) return
        setGame(gameData)
        setReviews(reviewData)
        setBacklogEntry(backlog.find((entry) => entry.gameId === gameData.id) ?? null)
        setLoadError(null)
      })
      .catch((err: Error) => {
        if (!ignore) setLoadError(err.message)
      })

    return () => {
      ignore = true
    }
  }, [id, user, reloadKey])

  // Runs a backlog/review change, shows any error, then reloads the page data
  async function runAction(action: () => Promise<unknown>) {
    setBusy(true)
    setActionError(null)

    try {
      await action()
      setReloadKey((key) => key + 1)
    } catch (err) {
      setActionError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (loadError) return <p className={errorClass}>Could not load game: {loadError}</p>
  if (!game) return <p className="text-muted">Loading game...</p>

  const myReview = user ? reviews.find((review) => review.userId === user.id) : undefined
  const otherReviews = reviews.filter((review) => review !== myReview)

  async function saveReview(rating: number, comment: string | undefined) {
    const body = { rating, comment }

    if (myReview) {
      await apiFetch(`/reviews/${myReview.id}`, { method: 'PUT', body })
    } else {
      await apiFetch(`/games/${id}/reviews`, { method: 'POST', body })
    }

    setEditingReview(false)
    setReloadKey((key) => key + 1)
  }

  const year = game.releaseDate ? new Date(game.releaseDate).getFullYear() : null

  return (
    <article>
      {/* Full-bleed hero: the art runs edge to edge and the title sits over its fading base */}
      <header className="relative left-1/2 -mt-8 w-screen -translate-x-1/2">
        {/* The title block sits inside the art's box, pinned to its bottom, so a
            long title grows the hero instead of spilling over the content below */}
        <div className="relative flex min-h-[clamp(16rem,55vh,34rem)] items-end overflow-hidden bg-shelf">
          {game.backgroundImage && (
            <img
              src={game.backgroundImage}
              alt=""
              className="hero-art absolute inset-0 size-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-vault via-vault/60 to-transparent" />

        <div className="relative mx-auto w-full max-w-6xl px-4 pt-24 sm:px-6">
          <Link to="/" className="text-sm text-muted hover:text-paper">
            All games
          </Link>
          <h2 className="mt-3 max-w-4xl text-4xl font-bold sm:text-6xl">
            {game.title}
          </h2>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-muted">
            <span>{game.genre ?? 'Unknown genre'}</span>
            {year && <span>Released {year}</span>}
            {game.averageRating !== null ? (
              <span className="flex items-center gap-2">
                <Rating value={game.averageRating} />
                <span className="font-bold text-paper">{game.averageRating.toFixed(1)}</span>
                <span>
                  from {game.reviewCount} review{game.reviewCount === 1 ? '' : 's'}
                </span>
              </span>
            ) : (
              <span>Not rated yet</span>
            )}
          </div>
        </div>
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <section className="order-2 max-w-2xl space-y-5 lg:order-1">
          <h3 className="text-2xl font-semibold">Reviews</h3>

          {user &&
            (!myReview ? (
              <ReviewForm submitLabel="Post review" onSubmit={saveReview} />
            ) : editingReview ? (
              <ReviewForm
                initialRating={myReview.rating}
                initialComment={myReview.comment}
                submitLabel="Save changes"
                onSubmit={saveReview}
                onCancel={() => setEditingReview(false)}
              />
            ) : (
              <div className="rounded-md border-l-4 border-trophy bg-shelf p-5">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-bold">Your review</p>
                  <span className="flex items-center gap-2">
                    <Rating value={myReview.rating} />
                    <span className="font-bold">{myReview.rating.toFixed(1)}</span>
                  </span>
                </div>
                {myReview.comment && (
                  <p className="mt-2 leading-relaxed text-paper/90">{myReview.comment}</p>
                )}
                <div className="mt-4 flex gap-2">
                  <button
                    disabled={busy}
                    onClick={() => setEditingReview(true)}
                    className={secondaryButtonClass}
                  >
                    Edit review
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm('Delete your review?')) {
                        runAction(() => apiFetch(`/reviews/${myReview.id}`, { method: 'DELETE' }))
                      }
                    }}
                    className={dangerButtonClass}
                  >
                    Delete review
                  </button>
                </div>
              </div>
            ))}

          {!user && (
            <p className="text-muted">
              <Link to="/login" className={linkClass}>
                Log in
              </Link>{' '}
              to rate and review this game.
            </p>
          )}

          {otherReviews.length === 0 && !myReview && (
            <p className="text-muted">No one has reviewed this game yet.</p>
          )}

          <ul className="divide-y divide-shelf-line/60">
            {otherReviews.map((review) => (
              <li key={review.id} className="py-4">
                <div className="flex items-center justify-between gap-4">
                  {/* The reviews endpoint returns userId but not username */}
                  <p className="text-sm text-muted">Player #{review.userId}</p>
                  <span className="flex items-center gap-2">
                    <Rating value={review.rating} />
                    <span className="text-sm font-bold">{review.rating.toFixed(1)}</span>
                  </span>
                </div>
                {review.comment && (
                  <p className="mt-2 leading-relaxed text-paper/90">{review.comment}</p>
                )}
              </li>
            ))}
          </ul>
        </section>

        <aside className="order-1 lg:order-2">
          <section className="rounded-md bg-shelf p-5 lg:sticky lg:top-6">
            <h3 className="mb-4 text-lg font-semibold">Your backlog</h3>

            {actionError && <p className={`${errorClass} mb-3`}>{actionError}</p>}

            {!user ? (
              <p className="text-sm text-muted">
                <Link to="/login" className={linkClass}>
                  Log in
                </Link>{' '}
                to track this game.
              </p>
            ) : backlogEntry ? (
              <div className="space-y-4">
                <StatusPicker
                  label="Backlog status"
                  value={backlogEntry.status}
                  disabled={busy}
                  onChange={(status) =>
                    runAction(() =>
                      apiFetch(`/games/${id}/backlog`, { method: 'PATCH', body: { status } }),
                    )
                  }
                />
                <button
                  disabled={busy}
                  onClick={() =>
                    runAction(() => apiFetch(`/games/${id}/backlog`, { method: 'DELETE' }))
                  }
                  className={`${dangerButtonClass} -ml-3 block`}
                >
                  Remove from backlog
                </button>
              </div>
            ) : (
              <>
                <p className="mb-4 text-sm text-muted">
                  Add it to your backlog to track whether you&apos;re playing, finished or dropped
                  it.
                </p>
                <button
                  disabled={busy}
                  onClick={() =>
                    runAction(() => apiFetch(`/games/${id}/backlog`, { method: 'POST' }))
                  }
                  className={`${primaryButtonClass} w-full`}
                >
                  Add to backlog
                </button>
              </>
            )}
          </section>
        </aside>
      </div>
    </article>
  )
}

export default GameDetailPage
