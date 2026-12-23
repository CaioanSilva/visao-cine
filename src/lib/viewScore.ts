import { eyePosition, screenCenter } from './geometry'
import type { Room } from './types'

// Parâmetros explicados em docs/nota-de-visao.md
export const SCORE_PARAMS = {
  idealDistanceRatio: 1.1,
  distanceTolerance: 8,
  vertical: { ideal: 5, worst: 35 },
  horizontal: { ideal: 5, worst: 45 },
  weights: { distance: 0.4, vertical: 0.3, horizontal: 0.3 },
}

const toDegrees = (radians: number) => (radians * 180) / Math.PI

export function linearScore(value: number, ideal: number, worst: number): number {
  return Math.min(1, Math.max(0, (worst - value) / (worst - ideal)))
}

export function viewMetrics(room: Room, seatId: string) {
  const eye = eyePosition(room, seatId)
  const center = screenCenter(room.geometry)
  const dx = center.x - eye.x
  const dy = center.y - eye.y
  return {
    distance: Math.hypot(dx, dy, eye.z),
    verticalAngle: toDegrees(Math.atan2(Math.abs(dy), eye.z)),
    horizontalAngle: toDegrees(Math.atan2(Math.abs(dx), eye.z)),
  }
}

export function viewScore(room: Room, seatId: string): number {
  const { distance, verticalAngle, horizontalAngle } = viewMetrics(room, seatId)
  const p = SCORE_PARAMS
  const idealDistance = p.idealDistanceRatio * room.geometry.screenWidth
  const total =
    p.weights.distance *
      linearScore(Math.abs(distance - idealDistance), 0, p.distanceTolerance) +
    p.weights.vertical * linearScore(verticalAngle, p.vertical.ideal, p.vertical.worst) +
    p.weights.horizontal *
      linearScore(horizontalAngle, p.horizontal.ideal, p.horizontal.worst)
  return Math.round(total * 100) / 10
}
