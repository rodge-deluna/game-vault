// A 5-star meter that can show halves (the API allows 0.5 steps).
// The gold stars are clipped to the rating's width over grey ones.

type RatingProps = {
  value: number
  size?: 'sm' | 'lg'
}

function Rating({ value, size = 'sm' }: RatingProps) {
  const percent = (Math.max(0, Math.min(5, value)) / 5) * 100
  const textSize = size === 'lg' ? 'text-2xl' : 'text-sm'

  return (
    <span
      role="img"
      aria-label={`Rated ${value.toFixed(1)} out of 5`}
      className={`relative inline-block leading-none tracking-[0.1em] ${textSize}`}
    >
      <span aria-hidden className="text-shelf-line">
        ★★★★★
      </span>
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-trophy"
        style={{ width: `${percent}%` }}
      >
        ★★★★★
      </span>
    </span>
  )
}

export default Rating
