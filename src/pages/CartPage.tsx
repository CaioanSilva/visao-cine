import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { findSession } from '../lib/catalog'
import { formatPrice } from '../lib/format'
import { cartTotal } from '../lib/selection'
import { useCartStore } from '../store/useCartStore'

const METHODS = ['Pix (simulado)', 'Cartão (simulado)']

export default function CartPage() {
  const seats = useCartStore((s) => s.seats)
  const toggle = useCartStore((s) => s.toggle)
  const checkout = useCartStore((s) => s.checkout)
  const [method, setMethod] = useState(METHODS[0])
  const navigate = useNavigate()

  if (seats.length === 0) {
    return (
      <>
        <h1>Carrinho</h1>
        <p>Seu carrinho está vazio.</p>
        <Link className="button" to="/">
          Ver filmes em cartaz
        </Link>
      </>
    )
  }

  const pay = () => {
    checkout(method)
    navigate('/confirmacao')
  }

  return (
    <>
      <h1>Carrinho</h1>
      <div className="cart-layout">
        <ul className="tickets">
          {seats.map((item) => {
            const data = findSession(item.sessionId)
            if (!data) return null
            return (
              <li className="card ticket" key={`${item.sessionId}-${item.seatId}`}>
                <img src={data.movie.poster} alt="" className="thumb" />
                <div className="ticket-info">
                  <strong>{data.movie.title}</strong>
                  <p className="meta">
                    {data.session.time} · {data.room.name} · Assento {item.seatId}
                  </p>
                  <Link to={`/sessao/${item.sessionId}`}>Ver sala</Link>
                </div>
                <div className="ticket-side">
                  <span>{formatPrice(item.price)}</span>
                  <button
                    type="button"
                    className="link"
                    aria-label={`Remover assento ${item.seatId} de ${data.movie.title}`}
                    onClick={() => toggle(item, data.occupied)}
                  >
                    Remover
                  </button>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="summary">
          <p className="total">
            Total <strong>{formatPrice(cartTotal(seats))}</strong>
          </p>

          <fieldset className="card">
            <legend>Forma de pagamento</legend>
            {METHODS.map((option) => (
              <label key={option}>
                <input
                  type="radio"
                  name="method"
                  checked={method === option}
                  onChange={() => setMethod(option)}
                />
                {option}
              </label>
            ))}
            <p className="hint">
              Demonstração: nenhum dado de pagamento é pedido ou enviado.
            </p>
          </fieldset>

          <button type="button" className="button wide" onClick={pay}>
            Simular pagamento
          </button>
        </div>
      </div>
    </>
  )
}
