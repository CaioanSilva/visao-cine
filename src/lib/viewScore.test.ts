import { describe, expect, it } from 'vitest'
import rooms from '../data/rooms.json'
import { eyePosition, screenCenter } from './geometry'
import { linearScore, viewMetrics, viewScore } from './viewScore'

const room = rooms[0]
const allSeats = room.rows.flatMap((row) =>
  Array.from({ length: room.seatsPerRow }, (_, i) => `${row}${i + 1}`),
)

describe('geometria da sala', () => {
  it('centraliza as colunas em torno do eixo da tela', () => {
    expect(eyePosition(room, 'A1').x).toBeCloseTo(-eyePosition(room, 'A18').x)
  })

  it('afasta e eleva as fileiras de A até L', () => {
    const a = eyePosition(room, 'A9')
    const l = eyePosition(room, 'L9')
    expect(a.z).toBe(5)
    expect(l.z).toBeCloseTo(5 + 11 * 1.05)
    expect(l.y).toBeGreaterThan(a.y)
  })

  it('posiciona o centro da tela na origem horizontal', () => {
    expect(screenCenter(room.geometry)).toEqual({ x: 0, y: 3.8, z: 0 })
  })

  it('rejeita assento que não existe na sala', () => {
    expect(() => eyePosition(room, 'M1')).toThrow()
    expect(() => eyePosition(room, 'A19')).toThrow()
  })
})

describe('linearScore', () => {
  it('vale 1 até o ideal, 0 a partir do limite e varia linearmente', () => {
    expect(linearScore(3, 5, 35)).toBe(1)
    expect(linearScore(20, 5, 35)).toBeCloseTo(0.5)
    expect(linearScore(50, 5, 35)).toBe(0)
  })
})

describe('nota de visão', () => {
  it('mede distância e ângulos até o centro da tela', () => {
    const m = viewMetrics(room, 'A1')
    expect(m.distance).toBeCloseTo(Math.hypot(5.1, 3.8 - 1.15, 5))
    expect(m.horizontalAngle).toBeCloseTo((Math.atan(5.1 / 5) * 180) / Math.PI)
    expect(m.verticalAngle).toBeCloseTo((Math.atan(2.65 / 5) * 180) / Math.PI)
  })

  it('fica sempre entre 0 e 10, com uma casa decimal', () => {
    for (const seat of allSeats) {
      const score = viewScore(room, seat)
      expect(score).toBeGreaterThanOrEqual(0)
      expect(score).toBeLessThanOrEqual(10)
      expect(Math.round(score * 10) / 10).toBe(score)
    }
  })

  it('é simétrica entre os lados da sala', () => {
    expect(viewScore(room, 'D2')).toBe(viewScore(room, 'D17'))
  })

  it('prefere o meio ao canto e à primeira fileira', () => {
    expect(viewScore(room, 'H9')).toBeGreaterThanOrEqual(9.5)
    expect(viewScore(room, 'H9')).toBeGreaterThan(viewScore(room, 'H1'))
    expect(viewScore(room, 'H9')).toBeGreaterThan(viewScore(room, 'A9'))
    expect(viewScore(room, 'A1')).toBeLessThan(3)
  })
})
