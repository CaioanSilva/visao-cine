import { lazy, Suspense } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import CartPage from './pages/CartPage'
import CatalogPage from './pages/CatalogPage'
import ConfirmationPage from './pages/ConfirmationPage'
import SessionPage from './pages/SessionPage'
import { useCartStore } from './store/useCartStore'

// A vista 3D carrega o Three.js só quando é aberta.
const SeatViewPage = lazy(() => import('./pages/SeatViewPage'))

export default function App() {
  const count = useCartStore((s) => s.seats.length)

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            Visão Cine
          </Link>
          <Link to="/carrinho" className="cart-link">
            Carrinho <span className="badge">{count}</span>
          </Link>
        </div>
      </header>
      <main>
        <Suspense fallback={<p className="hint">Carregando…</p>}>
          <Routes>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/sessao/:sessionId" element={<SessionPage />} />
            <Route path="/sessao/:sessionId/vista/:seatId" element={<SeatViewPage />} />
            <Route path="/carrinho" element={<CartPage />} />
            <Route path="/confirmacao" element={<ConfirmationPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <footer>Protótipo com dados fictícios. Nenhum pagamento é processado.</footer>
    </>
  )
}
