import MovieCard from '../components/MovieCard'
import { movies } from '../lib/catalog'

export default function CatalogPage() {
  return (
    <>
      <section className="hero">
        <p className="hero-title">Veja a tela antes de escolher a cadeira</p>
        <p>Escolha um horário e compare a vista de cada lugar.</p>
      </section>
      <h1>Em cartaz</h1>
      <div className="movie-grid">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </>
  )
}
