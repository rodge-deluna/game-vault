// Tailwind class lists shared across pages, so buttons and inputs look the
// same everywhere and can be restyled in one place. Colors come from the
// @theme tokens in index.css.

import type { Status } from './types'

export const labelClass = 'mb-1.5 block text-sm font-bold text-paper'

export const inputClass =
  'w-full rounded-md border border-shelf-line bg-shelf px-3 py-2.5 text-paper placeholder-muted/70 transition-colors focus:border-trophy focus:outline-none'

export const selectClass =
  'rounded-md border border-shelf-line bg-shelf px-2.5 py-1.5 text-sm text-paper focus:border-trophy focus:outline-none disabled:opacity-50'

export const primaryButtonClass =
  'rounded-md bg-trophy px-4 py-2.5 font-bold text-vault transition-colors hover:bg-trophy-bright active:translate-y-px disabled:opacity-50'

export const secondaryButtonClass =
  'rounded-md border border-shelf-line px-3 py-1.5 text-sm text-paper transition-colors hover:border-muted hover:bg-shelf disabled:opacity-40 disabled:hover:bg-transparent'

export const dangerButtonClass =
  'rounded-md px-3 py-1.5 text-sm text-danger transition-colors hover:bg-danger/10 disabled:opacity-40'

export const linkClass = 'font-bold text-trophy underline-offset-4 hover:underline'

export const errorClass = 'text-sm text-danger'

export const statusTextClass: Record<Status, string> = {
  WISHLIST: 'text-wishlist',
  PLAYING: 'text-playing',
  COMPLETED: 'text-completed',
  DROPPED: 'text-dropped',
}

export const statusBgClass: Record<Status, string> = {
  WISHLIST: 'bg-wishlist',
  PLAYING: 'bg-playing',
  COMPLETED: 'bg-completed',
  DROPPED: 'bg-dropped',
}
