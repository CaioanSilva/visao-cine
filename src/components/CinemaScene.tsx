import { PerspectiveCamera } from '@react-three/drei'
import { Canvas, invalidate, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef, type PointerEvent, type RefObject } from 'react'
import type { PerspectiveCamera as Camera } from 'three'
import { screenCenter } from '../lib/geometry'
import type { Room } from '../lib/types'
import Hall from './cinema/Hall'
import { createHall, worldEye } from './cinema/layout'
import Lights from './cinema/Lights'
import Seats from './cinema/Seats'

interface Look {
  yaw: number
  pitch: number
}

const HORIZONTAL_FOV = 75
const RADIANS_PER_PIXEL = 0.004

function initialLook(room: Room, seatId: string): Look {
  const eye = worldEye(room, seatId)
  const center = screenCenter(room.geometry)
  const dx = center.x - eye.x
  const dz = center.z - eye.z
  return {
    yaw: Math.atan2(-dx, -dz),
    pitch: Math.atan2(center.y - eye.y, Math.hypot(dx, dz)),
  }
}

function SeatCamera({
  room,
  seatId,
  look,
}: {
  room: Room
  seatId: string
  look: RefObject<Look>
}) {
  const camera = useRef<Camera>(null)
  const aspect = useThree((s) => s.size.width / s.size.height)
  const eye = worldEye(room, seatId)
  const halfWidth = Math.tan((HORIZONTAL_FOV * Math.PI) / 360)
  const fov = Math.min(90, Math.max(50, (Math.atan(halfWidth / aspect) * 360) / Math.PI))

  useFrame(() => {
    camera.current?.rotation.set(look.current.pitch, look.current.yaw, 0, 'YXZ')
  })

  return (
    <PerspectiveCamera
      ref={camera}
      makeDefault
      fov={fov}
      near={0.05}
      far={60}
      position={[eye.x, eye.y, eye.z]}
    />
  )
}

export default function CinemaScene({
  room,
  seatId,
  title,
  poster,
}: {
  room: Room
  seatId: string
  title: string
  poster: string
}) {
  const look = useRef<Look>(initialLook(room, seatId))
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const hall = useMemo(() => createHall(room), [room])

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const last = drag.current
    if (!last || last.id !== e.pointerId) return
    const { yaw, pitch } = look.current
    look.current = {
      yaw: yaw + (e.clientX - last.x) * RADIANS_PER_PIXEL,
      pitch: Math.min(
        1.2,
        Math.max(-1, pitch + (e.clientY - last.y) * RADIANS_PER_PIXEL),
      ),
    }
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
    invalidate()
  }
  const onPointerEnd = () => {
    drag.current = null
  }

  return (
    <div
      className="view"
      role="img"
      aria-label={`Vista da tela a partir do assento ${seatId}. Arraste para olhar ao redor.`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <p className="view-loading">Montando a sala…</p>
      {/* A sala é parada: só redesenha quando a pessoa olha ao redor, e as sombras
          são calculadas uma única vez. */}
      <Canvas
        dpr={[1, 1.75]}
        frameloop="demand"
        shadows="percentage"
        onCreated={({ gl }) => {
          gl.shadowMap.autoUpdate = false
          gl.shadowMap.needsUpdate = true
        }}
      >
        <color attach="background" args={['#0b0909']} />
        <SeatCamera room={room} seatId={seatId} look={look} />
        <Lights hall={hall} />
        <Hall room={room} hall={hall} title={title} poster={poster} />
        <Seats room={room} seatId={seatId} />
      </Canvas>
    </div>
  )
}
