import { eyePosition } from '../../lib/geometry'
import type { Room } from '../../lib/types'

/* Medidas da sala (em metros) derivadas da mesma geometria da nota de visão.
   Tela em z = 0, plateia em z positivo. */

const AISLE = 1.35
/** Distância entre o eixo da poltrona e o degrau à frente dela. */
const PLATFORM_FRONT = 0.63

export interface Hall {
  halfWidth: number
  halfSeats: number
  front: number
  back: number
  ceiling: number
  aisle: number
  slope: number
  platforms: { z0: number; z1: number; y: number }[]
  floorAt: (z: number) => number
}

export function createHall(room: Room): Hall {
  const g = room.geometry
  const halfSeats = (room.seatsPerRow * g.seatSpacing) / 2
  const lastRow = room.rows.length - 1
  const back = g.firstRowDistance + lastRow * g.rowSpacing + 1.3
  const slope = g.rowRise / g.rowSpacing
  const platforms = room.rows.slice(1).map((_, i) => {
    const z0 = g.firstRowDistance + (i + 1) * g.rowSpacing - PLATFORM_FRONT
    return {
      z0,
      z1: i + 1 === lastRow ? back : z0 + g.rowSpacing,
      y: (i + 1) * g.rowRise,
    }
  })
  return {
    halfWidth: halfSeats + AISLE,
    halfSeats,
    front: -0.8,
    back,
    ceiling: lastRow * g.rowRise + 4.4,
    aisle: AISLE,
    slope,
    platforms,
    // Linha média da escada, usada por corrimão, painéis e arandelas.
    floorAt: (z) =>
      Math.min(
        lastRow * g.rowRise,
        Math.max(0, (z - g.firstRowDistance + PLATFORM_FRONT) * slope),
      ),
  }
}

/* Com a tela embaixo no mapa, o lado esquerdo do mapa fica à direita de quem
   olha para a tela. Por isso o eixo x é espelhado na cena. */
export function worldEye(room: Room, seatId: string) {
  const eye = eyePosition(room, seatId)
  return { x: -eye.x, y: eye.y, z: eye.z }
}
