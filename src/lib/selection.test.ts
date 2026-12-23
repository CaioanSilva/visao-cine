import { describe, expect, it } from 'vitest'
import { cartTotal, MAX_SEATS, toggleSeat } from './selection'
import type { CartSeat } from './types'

const seat = (seatId: string, sessionId = 's1'): CartSeat => ({
  sessionId,
  seatId,
  price: 30,
})
const free = new Set<string>()

describe('toggleSeat', () => {
  it('adiciona um assento livre', () => {
    expect(toggleSeat([], seat('A1'), free)).toEqual({ cart: [seat('A1')] })
  })

  it('remove um assento já escolhido', () => {
    expect(toggleSeat([seat('A1')], seat('A1'), free)).toEqual({ cart: [] })
  })

  it('não seleciona assento ocupado', () => {
    const result = toggleSeat([], seat('A1'), new Set(['A1']))
    expect(result.cart).toEqual([])
    expect(result.error).toBe('occupied')
  })

  it(`limita a compra a ${MAX_SEATS} assentos, somando todas as sessões`, () => {
    const cart = ['A1', 'A2', 'A3', 'A4', 'A5'].map((id) => seat(id))
    cart.push(seat('A1', 's2'))
    const result = toggleSeat(cart, seat('A7'), free)
    expect(result.cart).toHaveLength(6)
    expect(result.error).toBe('limit')
  })

  it('trata o mesmo assento em outra sessão como outro ingresso', () => {
    expect(toggleSeat([seat('A1')], seat('A1', 's2'), free).cart).toHaveLength(2)
  })
})

describe('cartTotal', () => {
  it('soma os preços', () => {
    expect(cartTotal([seat('A1'), seat('A2')])).toBe(60)
    expect(cartTotal([])).toBe(0)
  })
})
