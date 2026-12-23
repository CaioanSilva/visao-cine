import type { CartSeat } from './types'

export const MAX_SEATS = 6

export type SelectionError = 'occupied' | 'limit'

export const sameSeat = (a: CartSeat, b: CartSeat) =>
  a.sessionId === b.sessionId && a.seatId === b.seatId

export function toggleSeat(
  cart: CartSeat[],
  seat: CartSeat,
  occupied: ReadonlySet<string>,
): { cart: CartSeat[]; error?: SelectionError } {
  if (occupied.has(seat.seatId)) return { cart, error: 'occupied' }
  if (cart.some((item) => sameSeat(item, seat))) {
    return { cart: cart.filter((item) => !sameSeat(item, seat)) }
  }
  if (cart.length >= MAX_SEATS) return { cart, error: 'limit' }
  return { cart: [...cart, seat] }
}

export const cartTotal = (cart: CartSeat[]) =>
  cart.reduce((total, item) => total + item.price, 0)
