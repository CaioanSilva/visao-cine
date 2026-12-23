import { useLayoutEffect, useRef } from 'react'
import { formatScore } from '../lib/format'
import type { Room } from '../lib/types'
import { viewScore } from '../lib/viewScore'

interface Props {
  room: Room
  occupied: ReadonlySet<string>
  accessible: ReadonlySet<string>
  selected: ReadonlySet<string>
  onToggle: (seatId: string) => void
}

function AccessibleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <circle cx="11" cy="4" r="2.2" fill="currentColor" />
      <path
        d="M11 8v7h6l2.5 5M11 11h5M9 11a5.5 5.5 0 1 0 6 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function SeatMap({
  room,
  occupied,
  accessible,
  selected,
  onToggle,
}: Props) {
  const scroller = useRef<HTMLDivElement>(null)

  // Em telas estreitas o mapa rola na horizontal; começa centralizado.
  useLayoutEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
  }, [])

  // Tela embaixo: a fileira A (mais próxima) é a última desenhada.
  const rows = [...room.rows].reverse()

  return (
    <div className="seatmap-scroll" ref={scroller}>
      <div className="seatmap">
        {rows.map((row) => (
          <div className="seat-row" key={row}>
            <span className="row-label">{row}</span>
            {Array.from({ length: room.seatsPerRow }, (_, i) => {
              const number = i + 1
              const id = `${row}${number}`
              const isOccupied = occupied.has(id)
              const isSelected = selected.has(id)
              const isAccessible = accessible.has(id)
              const score = isOccupied ? null : formatScore(viewScore(room, id))
              const state = isOccupied
                ? 'occupied'
                : isSelected
                  ? 'selected'
                  : isAccessible
                    ? 'accessible'
                    : 'free'
              const label = [
                `Assento ${id}`,
                isAccessible && 'acessível',
                isOccupied ? 'ocupado' : isSelected ? 'selecionado' : 'livre',
                score && `nota de visão ${score}`,
              ]
                .filter(Boolean)
                .join(', ')
              return (
                <button
                  key={id}
                  type="button"
                  className={`seat ${state}`}
                  disabled={isOccupied}
                  aria-pressed={isOccupied ? undefined : isSelected}
                  aria-label={label}
                  onClick={() => onToggle(id)}
                >
                  <span>{isAccessible && !isOccupied ? <AccessibleIcon /> : number}</span>
                  {score && <small>{score}</small>}
                </button>
              )
            })}
            <span className="row-label">{row}</span>
          </div>
        ))}
        <div className="screen">TELA</div>
      </div>
    </div>
  )
}
