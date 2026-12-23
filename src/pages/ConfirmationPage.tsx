import { Link, Navigate } from 'react-router-dom'
import { findSession } from '../lib/catalog'
import { formatPrice } from '../lib/format'
import { cartTotal } from '../lib/selection'
import { useCartStore } from '../store/useCartStore'

export default function ConfirmationPage() {
  const order = useCartStore((s) => s.order)
  if (!order) return <Navigate to="/" replace />

  return (
    <>
      <h1>Compra simulada concluída</h1>
      <div className="card confirmation">
        <p>
          Código do pedido <strong>{order.code}</strong>
        </p>
        <ul>
          {order.seats.map((item) => {
            const data = findSession(item.sessionId)
            return (
              <li key={`${item.sessionId}-${item.seatId}`}>
                {data?.movie.title} · {data?.session.time} · Assento {item.seatId}
              </li>
            )
          })}
        </ul>
        <p>
          {order.method} · Total {formatPrice(cartTotal(order.seats))}
        </p>
        <p className="hint">Nada foi cobrado e este código não vale como ingresso.</p>
      </div>
      <Link className="button" to="/">
        Voltar aos filmes
      </Link>
    </>
  )
}
