import { Link } from 'react-router-dom'
import { ratingLabel } from '../lib/format'
import type { Movie } from '../lib/types'

export default function MovieCard({ movie }: { movie: Movie }) {
  const [from, to] = movie.colors
  return (
    <article className="card movie">
      <div
        className="poster"
        aria-hidden="true"
        style={{ background: `linear-gradient(160deg, ${from}, ${to})` }}
      >
        {movie.title}
      </div>
      <div>
        <h2>{movie.title}</h2>
        <p className="meta">
          {movie.genre} · {movie.durationMin} min · {ratingLabel(movie.rating)}
        </p>
        <p className="synopsis">{movie.synopsis}</p>
        <ul className="times">
          {movie.sessions.map((session) => (
            <li key={session.id}>
              <Link to={`/sessao/${session.id}`} className="time">
                <strong>{session.time}</strong>
                <small>{session.format}</small>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
