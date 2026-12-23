const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const decimal = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export const formatPrice = (value: number) => currency.format(value)
export const formatScore = (value: number) => decimal.format(value)
export const ratingLabel = (rating: string) =>
  rating === 'L' ? 'Livre' : `${rating} anos`
