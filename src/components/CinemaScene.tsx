import { Instance, Instances, PerspectiveCamera } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type PointerEvent, type RefObject } from 'react'
import { CanvasTexture, SRGBColorSpace, type PerspectiveCamera as Camera } from 'three'
import { eyePosition, screenCenter } from '../lib/geometry'
import type { Room } from '../lib/types'

interface Look {
  yaw: number
  pitch: number
}

const HORIZONTAL_FOV = 75
const RADIANS_PER_PIXEL = 0.004

/* Com a tela embaixo no mapa, o lado esquerdo do mapa fica à direita de quem
   olha para a tela. Por isso o eixo x é espelhado na cena. */
function worldEye(room: Room, seatId: string) {
  const eye = eyePosition(room, seatId)
  return { x: -eye.x, y: eye.y, z: eye.z }
}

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
      position={[eye.x, eye.y, eye.z]}
    />
  )
}

function Screen({ room, title }: { room: Room; title: string }) {
  const g = room.geometry
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1434
    canvas.height = 600
    const ctx = canvas.getContext('2d')!
    const gradient = ctx.createLinearGradient(0, 0, 1434, 600)
    gradient.addColorStop(0, '#0A3A8C')
    gradient.addColorStop(1, '#5B5BEB')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 1434, 600)
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 12
    ctx.strokeRect(30, 30, 1374, 540)
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.font = 'bold 110px Roboto, sans-serif'
    ctx.fillText(title, 717, 310, 1280)
    ctx.font = '48px Roboto, sans-serif'
    ctx.fillText('Visão Cine · tela de demonstração', 717, 410)
    const result = new CanvasTexture(canvas)
    result.colorSpace = SRGBColorSpace
    return result
  }, [title])

  useEffect(() => () => texture.dispose(), [texture])

  const center = screenCenter(g)
  return (
    <mesh position={[center.x, center.y, center.z]}>
      <planeGeometry args={[g.screenWidth, g.screenHeight]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

function Auditorium({ room, seatId }: { room: Room; seatId: string }) {
  const g = room.geometry
  const width = room.seatsPerRow * g.seatSpacing + 3
  const depth = g.firstRowDistance + room.rows.length * g.rowSpacing + 2
  const others = room.rows.flatMap((row) =>
    Array.from({ length: room.seatsPerRow }, (_, i) => `${row}${i + 1}`).filter(
      (id) => id !== seatId,
    ),
  )

  return (
    <>
      <mesh position={[0, -0.05, depth / 2 - 1]}>
        <boxGeometry args={[width, 0.1, depth]} />
        <meshStandardMaterial color="#232a3d" />
      </mesh>
      {room.rows.slice(1).map((row, i) => {
        const height = (i + 1) * g.rowRise
        const z = g.firstRowDistance + (i + 1) * g.rowSpacing
        return (
          <mesh key={row} position={[0, height / 2, z]}>
            <boxGeometry args={[width, height, g.rowSpacing]} />
            <meshStandardMaterial color="#2b3349" />
          </mesh>
        )
      })}
      {[-width / 2, width / 2].map((x) => (
        <mesh key={x} position={[x, 5, depth / 2 - 1]}>
          <boxGeometry args={[0.1, 10, depth]} />
          <meshStandardMaterial color="#1a2033" />
        </mesh>
      ))}
      <mesh position={[0, 5, -0.2]}>
        <boxGeometry args={[width, 10, 0.1]} />
        <meshStandardMaterial color="#12172a" />
      </mesh>

      {/* Encostos das cadeiras */}
      <Instances limit={others.length}>
        <boxGeometry args={[g.seatSpacing * 0.82, 0.6, 0.12]} />
        <meshStandardMaterial color="#4b4f9e" />
        {others.map((id) => {
          const eye = worldEye(room, id)
          return (
            <Instance
              key={id}
              position={[eye.x, eye.y - g.eyeHeight + 0.65, eye.z + 0.25]}
            />
          )
        })}
      </Instances>
    </>
  )
}

export default function CinemaScene({
  room,
  seatId,
  title,
}: {
  room: Room
  seatId: string
  title: string
}) {
  const look = useRef<Look>(initialLook(room, seatId))
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)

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
      <Canvas dpr={[1, 2]}>
        <color attach="background" args={['#101522']} />
        <ambientLight intensity={1.2} />
        <directionalLight position={[0, 6, 1]} intensity={1.5} />
        <SeatCamera room={room} seatId={seatId} look={look} />
        <Screen room={room} title={title} />
        <Auditorium room={room} seatId={seatId} />
      </Canvas>
    </div>
  )
}
