import { useEffect, useMemo } from 'react'
import { AdditiveBlending } from 'three'
import { screenCenter } from '../../lib/geometry'
import type { Room } from '../../lib/types'
import { box, curtain, wallPanel } from './geometry'
import Instanced from './Instanced'
import type { Hall as HallShape } from './layout'
import {
  carpetTexture,
  ceilingTexture,
  createScreenTexture,
  exitSignTexture,
  fabricTexture,
  haloTexture,
  washTexture,
} from './textures'

type Point = [number, number, number]

const WALL_RED = '#b8141d'
const DARK = '#2a2526'
const DOOR = { z0: 1.15, z1: 2.65, height: 2.15 }
const FIRST_PANEL = 2.95
const PANELS = 5
const SIDES = [-1, 1]

/** Posições, ao longo da parede, das juntas entre painéis, onde ficam as arandelas. */
export function sconcePositions(hall: HallShape): Point[] {
  const length = (hall.back - FIRST_PANEL) / PANELS
  return SIDES.flatMap((side) =>
    Array.from({ length: PANELS }, (_, i): Point => {
      const z = FIRST_PANEL + i * length
      return [side * (hall.halfWidth - 0.14), hall.floorAt(z) + 2.45, z]
    }),
  )
}

function Floor({ hall }: { hall: HallShape }) {
  const { slabs, treads, lights } = useMemo(() => {
    const width = hall.halfWidth * 2
    const depth = hall.back - hall.front
    const slabs = [
      {
        geometry: box(width, 0.1, depth),
        position: [0, -0.05, hall.front + depth / 2] as Point,
      },
      ...hall.platforms.map(({ z0, z1, y }) => ({
        geometry: box(width, y, z1 - z0),
        position: [0, y / 2, (z0 + z1) / 2] as Point,
      })),
    ]
    const rise = hall.platforms[0].y
    const run = 0.5
    const aisleX = hall.halfSeats + hall.aisle / 2 + 0.03
    const treads: Point[] = []
    const lights: Point[] = []
    for (const { z0, y } of hall.platforms) {
      for (const side of SIDES) {
        const x = side * aisleX
        treads.push([x, y - (rise * 3) / 4, z0 - run / 2])
        lights.push([x, y - 0.02, z0 - 0.008], [x, y - rise / 2 - 0.02, z0 - run - 0.008])
      }
    }
    return {
      slabs,
      treads: { geometry: box(hall.aisle - 0.06, rise / 2, run), positions: treads },
      lights: { geometry: box(hall.aisle - 0.12, 0.014, 0.012), positions: lights },
    }
  }, [hall])

  const carpet = (
    <meshStandardMaterial
      map={carpetTexture()}
      bumpMap={carpetTexture()}
      bumpScale={1.2}
      roughness={0.97}
    />
  )

  return (
    <>
      {slabs.map((slab, i) => (
        <mesh key={i} geometry={slab.geometry} position={slab.position} receiveShadow>
          {carpet}
        </mesh>
      ))}
      {/* Degraus intermediários dos corredores e fitas de luz nas bordas */}
      <Instanced geometry={treads.geometry} positions={treads.positions}>
        {carpet}
      </Instanced>
      <Instanced geometry={lights.geometry} positions={lights.positions}>
        <meshBasicMaterial color="#ffd9a0" />
      </Instanced>
    </>
  )
}

function SideWall({ hall, side }: { hall: HallShape; side: number }) {
  const { base, panels, speakers, rail, brackets } = useMemo(() => {
    const depth = hall.back - hall.front
    const top = hall.ceiling - 0.95
    const length = (hall.back - FIRST_PANEL) / PANELS
    const spans = Array.from({ length: PANELS }, (_, i) => {
      const z0 = FIRST_PANEL + i * length + 0.1
      const z1 = FIRST_PANEL + (i + 1) * length - 0.1
      return [z0, z1, hall.floorAt(z0) + 1.15, hall.floorAt(z1) + 1.15]
    })
    spans.unshift([0.55, FIRST_PANEL - 0.1, DOOR.height + 0.5, DOOR.height + 0.5])

    // A face do painel aponta para dentro da sala nos dois lados.
    const panels = spans.map(([z0, z1, b0, b1]) =>
      side > 0 ? wallPanel(z0, z1, b0, b1, top) : wallPanel(-z1, -z0, b1, b0, top),
    )
    const speakers = spans
      .slice(1)
      .map(([z0, z1]): Point => [
        side * (hall.halfWidth - 0.24),
        top - 0.5,
        (z0 + z1) / 2,
      ])

    const railStart = hall.platforms[0].z0
    const railEnd = hall.back - 0.25
    const rise = hall.floorAt(railEnd) - hall.floorAt(railStart)
    const run = railEnd - railStart
    return {
      base: box(0.2, hall.ceiling, depth),
      panels,
      speakers,
      rail: {
        length: Math.hypot(rise, run),
        angle: Math.atan2(rise, run),
        position: [
          side * (hall.halfWidth - 0.1),
          (hall.floorAt(railStart) + hall.floorAt(railEnd)) / 2 + 0.92,
          (railStart + railEnd) / 2,
        ] as Point,
      },
      brackets: Array.from({ length: 9 }, (_, i): Point => {
        const z = railStart + 0.3 + (i * (run - 0.6)) / 8
        return [side * (hall.halfWidth - 0.05), hall.floorAt(z) + 0.89, z]
      }),
    }
  }, [hall, side])

  const doorZ = (DOOR.z0 + DOOR.z1) / 2
  const inner = side * hall.halfWidth
  const facing = (-side * Math.PI) / 2

  return (
    <>
      <mesh
        geometry={base}
        position={[
          side * (hall.halfWidth + 0.1),
          hall.ceiling / 2,
          (hall.front + hall.back) / 2,
        ]}
        receiveShadow
      >
        <meshStandardMaterial color={DARK} roughness={0.8} />
      </mesh>

      {panels.map((geometry, i) => (
        <mesh
          key={i}
          geometry={geometry}
          position={[inner, 0, 0]}
          rotation={[0, facing, 0]}
          receiveShadow
        >
          <meshStandardMaterial
            color={WALL_RED}
            map={fabricTexture()}
            bumpMap={fabricTexture()}
            bumpScale={0.25}
            roughness={0.92}
          />
        </mesh>
      ))}

      {speakers.map((position, i) => (
        <group key={i} position={position} rotation={[0, facing, 0]}>
          <group rotation={[0.3, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.36, 0.52, 0.26]} />
              <meshStandardMaterial color="#101012" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.133]}>
              <planeGeometry args={[0.31, 0.47]} />
              <meshStandardMaterial
                color="#2c2c30"
                bumpMap={fabricTexture()}
                bumpScale={3}
                roughness={0.75}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Corrimão */}
      <mesh position={rail.position} rotation={[Math.PI / 2 - rail.angle, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, rail.length, 12]} />
        <meshStandardMaterial color="#8d8a86" metalness={0.9} roughness={0.32} />
      </mesh>
      {brackets.map((position, i) => (
        <mesh key={i} position={position} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 0.1, 8]} />
          <meshStandardMaterial color="#8d8a86" metalness={0.9} roughness={0.35} />
        </mesh>
      ))}

      {/* Porta de saída */}
      <group position={[inner, 0, doorZ]} rotation={[0, facing, 0]}>
        <mesh position={[0, DOOR.height / 2, 0.02]}>
          <boxGeometry args={[DOOR.z1 - DOOR.z0 + 0.16, DOOR.height + 0.08, 0.05]} />
          <meshStandardMaterial color="#0c0b0c" roughness={0.6} />
        </mesh>
        {SIDES.map((leaf) => (
          <group key={leaf} position={[leaf * 0.375, 0, 0.055]}>
            <mesh position={[0, DOOR.height / 2, 0]}>
              <boxGeometry args={[0.735, DOOR.height - 0.02, 0.04]} />
              <meshStandardMaterial color="#3a2a28" roughness={0.55} />
            </mesh>
            <mesh position={[0, 1.02, 0.05]}>
              <boxGeometry args={[0.6, 0.05, 0.04]} />
              <meshStandardMaterial color="#a5a29d" metalness={0.9} roughness={0.3} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, DOOR.height + 0.22, 0.06]}>
          <planeGeometry args={[0.52, 0.195]} />
          <meshBasicMaterial map={exitSignTexture()} />
        </mesh>
      </group>
    </>
  )
}

function Ceiling({ hall }: { hall: HallShape }) {
  const { slab, lamps, vents } = useMemo(() => {
    const lamps: Point[] = []
    const vents: Point[] = []
    for (const x of [-4.8, -1.6, 1.6, 4.8]) {
      for (let z = 2.4; z < hall.back - 0.5; z += 2.4) {
        lamps.push([x, hall.ceiling - 0.006, z])
      }
    }
    for (const x of [-3.2, 3.2]) {
      for (const z of [4.8, 9.6, 14.4]) vents.push([x, hall.ceiling - 0.03, z])
    }
    return {
      slab: box(hall.halfWidth * 2, 0.1, hall.back - hall.front),
      lamps,
      vents,
    }
  }, [hall])

  return (
    <>
      <mesh
        geometry={slab}
        position={[0, hall.ceiling + 0.05, (hall.front + hall.back) / 2]}
      >
        <meshStandardMaterial
          color="#c2c0bd"
          map={ceilingTexture()}
          bumpMap={ceilingTexture()}
          bumpScale={2}
          roughness={0.95}
        />
      </mesh>
      {lamps.map((position, i) => (
        <group key={i} position={position} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <ringGeometry args={[0.075, 0.105, 28]} />
            <meshStandardMaterial color="#d8d4ce" metalness={0.4} roughness={0.4} />
          </mesh>
          <mesh>
            <circleGeometry args={[0.075, 24]} />
            <meshBasicMaterial color="#fff0d6" />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              map={haloTexture()}
              transparent
              opacity={0.45}
              depthWrite={false}
              blending={AdditiveBlending}
            />
          </mesh>
        </group>
      ))}
      {vents.map((position, i) => (
        <group key={i} position={position} rotation={[Math.PI / 2, 0, 0]}>
          {[0.1, 0.18, 0.26, 0.34].map((radius) => (
            <mesh key={radius}>
              <torusGeometry args={[radius, 0.018, 8, 36]} />
              <meshStandardMaterial color="#6b6661" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  )
}

function Sconces({ hall }: { hall: HallShape }) {
  const positions = useMemo(() => sconcePositions(hall), [hall])
  return positions.map(([x, y, z], i) => (
    <group key={i} position={[x, y, z]} rotation={[0, (-Math.sign(x) * Math.PI) / 2, 0]}>
      <mesh>
        <cylinderGeometry args={[0.085, 0.085, 0.3, 20]} />
        <meshStandardMaterial color="#b9b4ac" metalness={0.8} roughness={0.35} />
      </mesh>
      {[-0.152, 0.152].map((offset) => (
        <mesh
          key={offset}
          position={[0, offset, 0]}
          rotation={[(-Math.sign(offset) * Math.PI) / 2, 0, 0]}
        >
          <circleGeometry args={[0.075, 20]} />
          <meshBasicMaterial color="#fff3dd" />
        </mesh>
      ))}
      {/* Facho sobre a parede e brilho em volta da lâmpada */}
      <mesh position={[0, 0, -0.055]}>
        <planeGeometry args={[2.1, 3.6]} />
        <meshBasicMaterial
          map={washTexture()}
          transparent
          opacity={0.6}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      {[-0.2, 0.2].map((offset) => (
        <sprite key={offset} position={[0, offset, 0.06]} scale={0.7}>
          <spriteMaterial
            map={haloTexture()}
            transparent
            opacity={0.8}
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  ))
}

function Stage({
  room,
  hall,
  title,
  poster,
}: {
  room: Room
  hall: HallShape
  title: string
  poster: string
}) {
  const g = room.geometry
  const center = screenCenter(g)
  const picture = useMemo(() => createScreenTexture(title, poster), [title, poster])
  useEffect(() => () => picture.dispose(), [picture])

  const border = 0.16
  const drapeWidth = hall.halfWidth - g.screenWidth / 2 - border
  const drape = useMemo(
    () => curtain(drapeWidth, hall.ceiling),
    [drapeWidth, hall.ceiling],
  )
  const black = <meshStandardMaterial color="#070708" roughness={0.95} />

  return (
    <>
      <mesh position={[0, hall.ceiling / 2, hall.front + 0.3]}>
        <planeGeometry args={[hall.halfWidth * 2, hall.ceiling]} />
        {black}
      </mesh>
      <mesh position={[center.x, center.y, center.z]}>
        <planeGeometry args={[g.screenWidth, g.screenHeight]} />
        <meshBasicMaterial map={picture} toneMapped={false} />
      </mesh>

      {/* Moldura preta em volta da tela */}
      {SIDES.map((side) => (
        <mesh
          key={`v${side}`}
          position={[side * (g.screenWidth + border) * 0.5, center.y, 0]}
        >
          <boxGeometry args={[border, g.screenHeight + border * 2, 0.12]} />
          {black}
        </mesh>
      ))}
      {SIDES.map((side) => (
        <mesh
          key={`h${side}`}
          position={[0, center.y + side * (g.screenHeight + border) * 0.5, 0]}
        >
          <boxGeometry args={[g.screenWidth, border, 0.12]} />
          {black}
        </mesh>
      ))}

      {SIDES.map((side) => (
        <mesh
          key={`c${side}`}
          geometry={drape}
          position={[side * (hall.halfWidth - drapeWidth / 2), hall.ceiling / 2, 0.02]}
        >
          <meshStandardMaterial color="#2a0c10" roughness={0.9} />
        </mesh>
      ))}

      {/* Palco baixo sob a tela */}
      <mesh position={[0, 0.4, 0]} receiveShadow>
        <boxGeometry args={[hall.halfWidth * 2, 0.8, 1.1]} />
        <meshStandardMaterial color="#0e0d0e" roughness={0.7} />
      </mesh>
    </>
  )
}

function RearWall({ hall }: { hall: HallShape }) {
  const floor = hall.floorAt(hall.back)
  const width = (hall.halfWidth * 2 - 0.4) / 4
  const panel = useMemo(
    () =>
      wallPanel(-width / 2 + 0.05, width / 2 - 0.05, 0, 0, hall.ceiling - floor - 2.1),
    [width, hall.ceiling, floor],
  )

  return (
    <group position={[0, 0, hall.back]} rotation={[0, Math.PI, 0]}>
      <mesh position={[0, hall.ceiling / 2, 0]}>
        <planeGeometry args={[hall.halfWidth * 2, hall.ceiling]} />
        <meshStandardMaterial color={DARK} roughness={0.85} />
      </mesh>
      {[-1.5, -0.5, 0.5, 1.5].map((n) => (
        <mesh
          key={n}
          geometry={panel}
          position={[n * width, floor + 1.15, 0]}
          receiveShadow
        >
          <meshStandardMaterial
            color={WALL_RED}
            map={fabricTexture()}
            bumpMap={fabricTexture()}
            bumpScale={0.25}
            roughness={0.92}
          />
        </mesh>
      ))}
      {/* Janela da cabine de projeção */}
      <group position={[0, hall.ceiling - 0.5, 0.03]}>
        <mesh>
          <boxGeometry args={[1.3, 0.55, 0.06]} />
          <meshStandardMaterial color="#0b0b0c" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[1.14, 0.4]} />
          <meshStandardMaterial color="#1b2430" roughness={0.12} metalness={0.4} />
        </mesh>
        <mesh position={[0.2, 0, 0.04]}>
          <circleGeometry args={[0.07, 24]} />
          <meshBasicMaterial color="#e8f0ff" />
        </mesh>
        <sprite position={[0.2, 0, 0.08]} scale={0.9}>
          <spriteMaterial
            map={haloTexture()}
            transparent
            opacity={0.7}
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </sprite>
      </group>
    </group>
  )
}

export default function Hall(props: {
  room: Room
  hall: HallShape
  title: string
  poster: string
}) {
  const { hall } = props
  return (
    <>
      <Floor hall={hall} />
      {SIDES.map((side) => (
        <SideWall key={side} hall={hall} side={side} />
      ))}
      <Ceiling hall={hall} />
      <Sconces hall={hall} />
      <Stage {...props} />
      <RearWall hall={hall} />
    </>
  )
}
