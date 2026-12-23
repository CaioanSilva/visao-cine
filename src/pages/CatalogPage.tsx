import MovieCard from '../components/MovieCard'
import { movies } from '../lib/catalog'

export default function CatalogPage() {
  return (
    <>
      <h1>Em cartaz</h1>
      <p className="hint">
        Escolha um horário para ver a sala e a vista de cada cadeira.
      </p>
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </>
  )
}
