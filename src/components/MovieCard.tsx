import { Link } from 'react-router-dom'
import { ratingLabel } from '../lib/format'
import type { Movie } from '../lib/types'

export default function MovieCard({ movie }: { movie: Movie }) {
  const [from, to] = movie.colors
  return (
    <article className="card movie">
      <div
        className="poster"
        style={{ background: `linear-gradient(160deg, ${from}, ${to})` }}
      >
        <img src={movie.poster} alt="" width="600" height="900" />
        <span className="rating">{ratingLabel(movie.rating)}</span>
      </div>
      <div className="movie-info">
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
