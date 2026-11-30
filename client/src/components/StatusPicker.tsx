import { STATUSES, STATUS_LABELS, type Status } from '../types'
import { statusBgClass } from '../ui'

// Segmented control for a backlog status. All four options stay visible,
// so the current status reads at a glance and changing it is one click.

type StatusPickerProps = {
  value: Status
  onChange: (status: Status) => void
  disabled?: boolean
  label: string
}

function StatusPicker({ value, onChange, disabled, label }: StatusPickerProps) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-md bg-vault p-1">
      {STATUSES.map((status) => {
        const selected = status === value

        return (
          <button
            key={status}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => !selected && onChange(status)}
            className={`flex items-center gap-2 rounded px-3 py-1.5 text-sm transition-colors disabled:opacity-50 ${
              selected ? 'bg-shelf font-bold text-paper' : 'text-muted hover:text-paper'
            }`}
          >
            <span
              aria-hidden
              className={`size-2 rounded-full ${statusBgClass[status]} ${selected ? '' : 'opacity-50'}`}
            />
            {STATUS_LABELS[status]}
          </button>
        )
      })}
    </div>
  )
}

export default StatusPicker
