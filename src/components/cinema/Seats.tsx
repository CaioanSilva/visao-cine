import { useMemo } from 'react'
import { DoubleSide } from 'three'
import type { Room } from '../../lib/types'
import { seatParts } from './geometry'
import Instanced from './Instanced'
import { worldEye } from './layout'
import { fabricTexture } from './textures'

type Point = [number, number, number]

export default function Seats({ room, seatId }: { room: Room; seatId: string }) {
  const { seats, others, arms } = useMemo(() => {
    const g = room.geometry
    const seats: Point[] = []
    const others: Point[] = []
    const arms: Point[] = []
    for (const row of room.rows) {
      for (let n = 1; n <= room.seatsPerRow; n++) {
        const id = `${row}${n}`
        const eye = worldEye(room, id)
        const point: Point = [eye.x, eye.y - g.eyeHeight, eye.z]
        seats.push(point)
        // O encosto da própria cadeira fica atrás da cabeça e não é desenhado.
        if (id !== seatId) others.push(point)
        arms.push([point[0] + g.seatSpacing / 2, point[1], point[2]])
        if (n === room.seatsPerRow) {
          arms.push([point[0] - g.seatSpacing / 2, point[1], point[2]])
        }
      }
    }
    return { seats, others, arms }
  }, [room, seatId])

  const parts = seatParts()
  const upholstery = (
    <meshStandardMaterial
      color="#a80f18"
      map={fabricTexture()}
      bumpMap={fabricTexture()}
      bumpScale={0.12}
      roughness={0.85}
    />
  )
  const plastic = <meshStandardMaterial color="#232326" roughness={0.55} />

  return (
    <>
      <Instanced geometry={parts.cushion} positions={seats} variation={0.18} castShadow>
        {upholstery}
      </Instanced>
      <Instanced geometry={parts.backrest} positions={others} variation={0.18} castShadow>
        {upholstery}
      </Instanced>
      <Instanced geometry={parts.shell} positions={others} variation={0.25} castShadow>
        {plastic}
      </Instanced>
      <Instanced geometry={parts.base} positions={seats}>
        {plastic}
      </Instanced>
      <Instanced geometry={parts.armrest} positions={arms} castShadow>
        <meshStandardMaterial color="#141416" roughness={0.38} side={DoubleSide} />
      </Instanced>
    </>
  )
}
