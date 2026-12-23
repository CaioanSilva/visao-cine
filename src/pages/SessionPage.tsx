import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import SeatMap from '../components/SeatMap'
import { findSession } from '../lib/catalog'
import { formatPrice, formatScore } from '../lib/format'
import { MAX_SEATS } from '../lib/selection'
import { viewScore } from '../lib/viewScore'
import { useCartStore } from '../store/useCartStore'

export default function SessionPage() {
  const { sessionId } = useParams()
  const data = findSession(sessionId)
  const cart = useCartStore((s) => s.seats)
  const toggle = useCartStore((s) => s.toggle)
  const [focus, setFocus] = useState<string>()
  const [message, setMessage] = useState('')

  if (!data) return <Navigate to="/" replace />
  const { movie, session, room, occupied, accessible } = data

  const selected = cart.filter((s) => s.sessionId === session.id).map((s) => s.seatId)
  // A cadeira em foco é a última escolhida que continua selecionada.
  const current = focus && selected.includes(focus) ? focus : selected.at(-1)

  const onToggle = (seatId: string) => {
    const error = toggle(
      { sessionId: session.id, seatId, price: session.price },
      occupied,
    )
    setMessage(error === 'limit' ? `Limite de ${MAX_SEATS} assentos por compra.` : '')
    setFocus(seatId)
  }

  return (
    <>
      <Link to="/" className="back">
        ← Filmes
      </Link>
      <div className="session-head">
        <img src={movie.poster} alt="" className="thumb" />
        <div>
          <h1>{movie.title}</h1>
          <p className="meta">
            {session.time} · {room.name} · {session.format} · {formatPrice(session.price)}
          </p>
        </div>
      </div>

      <div className="session-layout">
        <div className="session-info">
          <ul className="legend">
            <li>
              <i className="seat free" /> Livre
            </li>
            <li>
              <i className="seat occupied" /> Ocupado
            </li>
            <li>
              <i className="seat selected" /> Selecionado
            </li>
            <li>
              <i className="seat accessible" /> Acessível
            </li>
          </ul>
          <p className="hint">
            O número pequeno é a nota de visão, de 0 a 10. Se precisar, arraste o mapa
            para ver toda a sala.
          </p>
        </div>

        <div className="session-map">
          <SeatMap
            room={room}
            occupied={occupied}
            accessible={accessible}
            selected={new Set(selected)}
            onToggle={onToggle}
          />
        </div>

        <div className="bottom-bar">
          <p role="status" className="status">
            {message ||
              (current
                ? `Cadeira ${current}: nota de visão ${formatScore(viewScore(room, current))}`
                : 'Selecione um assento.')}
          </p>
          <div className="actions">
            {current ? (
              <Link
                className="button secondary"
                to={`/sessao/${session.id}/vista/${current}`}
              >
                Ver a tela da minha cadeira
              </Link>
            ) : (
              <button className="button secondary" disabled>
                Ver a tela da minha cadeira
              </button>
            )}
            <Link className="button" to="/carrinho">
              Carrinho ({cart.length}/{MAX_SEATS})
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
