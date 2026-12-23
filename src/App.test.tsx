import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { findSession } from './lib/catalog'
import { useCartStore } from './store/useCartStore'

// jsdom não tem WebGL: a cena 3D é substituída, o restante do fluxo é real.
vi.mock('./components/CinemaScene', () => ({ default: () => <div>cena 3D</div> }))
HTMLCanvasElement.prototype.getContext = (() => ({})) as never

const data = findSession('orbita-1400')!
const occupiedSeat = [...data.occupied][0]
const freeSeats = data.room.rows
  .flatMap((row) => Array.from({ length: 18 }, (_, i) => `${row}${i + 1}`))
  .filter((id) => !data.occupied.has(id) && !data.accessible.has(id))

const seatButton = (id: string) =>
  screen.getByRole('button', { name: new RegExp(`^Assento ${id},`) })

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

beforeEach(() => useCartStore.getState().reset())

describe('fluxo de compra', () => {
  it('vai do catálogo à vista 3D, volta ao mapa e conclui a compra', async () => {
    const user = userEvent.setup()
    renderAt('/')

    await user.click(screen.getByRole('link', { name: /14:00/ }))
    await user.click(seatButton(freeSeats[0]))
    await user.click(screen.getByRole('link', { name: 'Ver a tela da minha cadeira' }))
    expect(await screen.findByText('cena 3D')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Voltar ao mapa' }))
    expect(seatButton(freeSeats[0])).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('link', { name: /^Carrinho \(1\/6\)/ }))
    await user.click(screen.getByRole('button', { name: 'Simular pagamento' }))
    expect(
      screen.getByRole('heading', { name: 'Compra simulada concluída' }),
    ).toBeInTheDocument()
    expect(useCartStore.getState().seats).toEqual([])
  })

  it('não deixa selecionar assento ocupado', async () => {
    renderAt('/sessao/orbita-1400')
    expect(seatButton(occupiedSeat)).toBeDisabled()
    await userEvent.click(seatButton(occupiedSeat))
    expect(useCartStore.getState().seats).toEqual([])
  })

  it('mostra a nota de visão em cada assento livre', () => {
    renderAt('/sessao/orbita-1400')
    const free = screen.getAllByRole('button', { name: /nota de visão \d+,\d/ })
    expect(free).toHaveLength(216 - data.occupied.size)
  })

  it('avisa ao passar de 6 assentos', async () => {
    renderAt('/sessao/orbita-1400')
    for (const id of freeSeats.slice(0, 7)) await userEvent.click(seatButton(id))
    expect(useCartStore.getState().seats).toHaveLength(6)
    expect(screen.getByRole('status')).toHaveTextContent('Limite de 6 assentos')
  })

  it('não abre a vista de um assento ocupado pelo endereço', () => {
    renderAt(`/sessao/orbita-1400/vista/${occupiedSeat}`)
    expect(
      screen.getByRole('button', { name: 'Ver a tela da minha cadeira' }),
    ).toBeDisabled()
  })
})
