// Box art for a game, or a placeholder built from its title when RAWG had no image.

type GameArtProps = {
  title: string
  src: string | null
  className?: string
}

function GameArt({ title, src, className = '' }: GameArtProps) {
  if (src) {
    return <img src={src} alt="" loading="lazy" className={`object-cover ${className}`} />
  }

  return (
    <div
      aria-hidden
      className={`flex items-center justify-center bg-shelf font-display text-5xl font-extrabold text-muted/50 ${className}`}
    >
      {title.charAt(0).toUpperCase()}
    </div>
  )
}

export default GameArt
