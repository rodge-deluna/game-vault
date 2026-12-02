import { useState, type FormEvent } from 'react'
import {
  errorClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  selectClass,
} from '../ui'
import Rating from './Rating'

// The API accepts 0.5 to 5 in 0.5 steps
const RATING_OPTIONS = Array.from({ length: 10 }, (_, i) => (i + 1) / 2)

type ReviewFormProps = {
  initialRating?: number
  initialComment?: string | null
  submitLabel: string
  onSubmit: (rating: number, comment: string | null) => Promise<void>
  onCancel?: () => void
}

function ReviewForm({
  initialRating = 5,
  initialComment,
  submitLabel,
  onSubmit,
  onCancel,
}: ReviewFormProps) {
  const [rating, setRating] = useState(initialRating)
  const [comment, setComment] = useState(initialComment ?? '')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      // The API rejects an empty string. null (unlike undefined, which JSON
      // drops) also clears an existing comment.
      await onSubmit(rating, comment.trim() || null)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-md bg-shelf p-5">
      <div>
        <label htmlFor="review-rating" className={labelClass}>
          Your rating
        </label>
        <div className="flex items-center gap-3">
          <select
            id="review-rating"
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className={selectClass}
          >
            {RATING_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value.toFixed(1)}
              </option>
            ))}
          </select>
          <Rating value={rating} size="lg" />
        </div>
      </div>

      <div>
        <label htmlFor="review-comment" className={labelClass}>
          Comment <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="review-comment"
          placeholder="What stood out, good or bad?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          className={`${inputClass} bg-vault`}
        />
      </div>

      {error && <p className={errorClass}>{error}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={submitting} className={primaryButtonClass}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={secondaryButtonClass}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default ReviewForm
