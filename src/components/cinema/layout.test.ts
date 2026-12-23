import { describe, expect, it } from 'vitest'
import rooms from '../../data/rooms.json'
import { createHall, worldEye } from './layout'

const room = rooms[0]
const hall = createHall(room)

describe('sala 3D', () => {
  it('apoia cada fileira no seu degrau', () => {
    room.rows.slice(1).forEach((row, i) => {
      const eye = worldEye(room, `${row}9`)
      const platform = hall.platforms[i]
      expect(platform.y).toBeCloseTo(eye.y - room.geometry.eyeHeight)
      expect(eye.z).toBeGreaterThan(platform.z0)
      expect(eye.z).toBeLessThan(platform.z1)
    })
  })

  it('mantém poltronas e tela dentro das paredes', () => {
    expect(Math.abs(worldEye(room, 'L1').x)).toBeLessThan(hall.halfSeats)
    expect(room.geometry.screenWidth / 2).toBeLessThan(hall.halfWidth)
    expect(hall.back).toBeGreaterThan(worldEye(room, 'L1').z)
    expect(hall.ceiling).toBeGreaterThan(worldEye(room, 'L1').y + 1)
  })

  it('espelha o mapa: a cadeira 1 fica à direita de quem olha para a tela', () => {
    expect(worldEye(room, 'A1').x).toBeGreaterThan(0)
  })
})
