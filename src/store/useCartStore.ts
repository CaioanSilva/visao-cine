import { create } from 'zustand'
import { toggleSeat, type SelectionError } from '../lib/selection'
import type { CartSeat } from '../lib/types'

export interface Order {
  code: string
  seats: CartSeat[]
  method: string
}

interface CartState {
  seats: CartSeat[]
  order: Order | null
  toggle: (seat: CartSeat, occupied: ReadonlySet<string>) => SelectionError | undefined
  checkout: (method: string) => void
  reset: () => void
}

export const useCartStore = create<CartState>((set, get) => ({
  seats: [],
  order: null,
  toggle: (seat, occupied) => {
    const result = toggleSeat(get().seats, seat, occupied)
    set({ seats: result.cart })
    return result.error
  },
  // Pagamento simulado: nada é enviado para fora do navegador.
  checkout: (method) => {
    const { seats } = get()
    if (seats.length === 0) return
    const code = `VC-${Date.now().toString(36).toUpperCase().slice(-6)}`
    set({ order: { code, seats, method }, seats: [] })
  },
  reset: () => set({ seats: [], order: null }),
}))
