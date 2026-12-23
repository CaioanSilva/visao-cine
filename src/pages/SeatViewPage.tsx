import { Link, Navigate, useParams } from 'react-router-dom'
import CinemaScene from '../components/CinemaScene'
import { findSession } from '../lib/catalog'
import { formatScore } from '../lib/format'
import { viewMetrics, viewScore } from '../lib/viewScore'

function hasWebGL() {
  return Boolean(document.createElement('canvas').getContext('webgl2'))
}

export default function SeatViewPage() {
  const { sessionId, seatId = '' } = useParams()
  const data = findSession(sessionId)
  if (!data) return <Navigate to="/" replace />

  const { movie, room, session, occupied } = data
  const valid =
    room.rows.some((row) =>
      Array.from({ length: room.seatsPerRow }, (_, i) => `${row}${i + 1}`).includes(
        seatId,
      ),
    ) && !occupied.has(seatId)
  if (!valid) return <Navigate to={`/sessao/${session.id}`} replace />

  const { distance } = viewMetrics(room, seatId)

  return (
    <>
      <h1>Vista da cadeira {seatId}</h1>
      <p className="meta">
        Nota de visão {formatScore(viewScore(room, seatId))} · {formatScore(distance)} m
        até o centro da tela
      </p>
      {hasWebGL() ? (
        <CinemaScene
          key={seatId}
          room={room}
          seatId={seatId}
          title={movie.title}
          poster={movie.poster}
        />
      ) : (
        <div className="view">
          <p className="view-fallback">Seu navegador não conseguiu abrir a vista 3D.</p>
        </div>
      )}
      <p className="hint">Arraste com o dedo ou o mouse para olhar ao redor.</p>
      <Link className="button wide" to={`/sessao/${session.id}`}>
        Voltar ao mapa
      </Link>
    </>
  )
}
