import type { Room, RoomGeometry } from './types'

export interface Point {
  x: number
  y: number
  z: number
}

export function parseSeatId(seatId: string): { row: string; number: number } {
  const match = /^([A-Z])(\d+)$/.exec(seatId)
  if (!match) throw new Error(`Assento inválido: ${seatId}`)
  return { row: match[1], number: Number(match[2]) }
}

// Origem no chão, no centro da tela. x: lateral, y: altura, z: distância da tela.
export function eyePosition(room: Room, seatId: string): Point {
  const { row, number } = parseSeatId(seatId)
  const rowIndex = room.rows.indexOf(row)
  if (rowIndex < 0 || number < 1 || number > room.seatsPerRow) {
    throw new Error(`Assento inexistente na ${room.name}: ${seatId}`)
  }
  const g = room.geometry
  return {
    x: (number - (room.seatsPerRow + 1) / 2) * g.seatSpacing,
    y: rowIndex * g.rowRise + g.eyeHeight,
    z: g.firstRowDistance + rowIndex * g.rowSpacing,
  }
}

export function screenCenter(g: RoomGeometry): Point {
  return { x: 0, y: g.screenBottom + g.screenHeight / 2, z: 0 }
}
