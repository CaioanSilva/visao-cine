import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Color, Matrix4, type BufferGeometry, type InstancedMesh } from 'three'
import { seededRandom } from './textures'

interface Props {
  geometry: BufferGeometry
  positions: [number, number, number][]
  /** Variação de tom entre as peças, para não parecerem cópias idênticas. */
  variation?: number
  castShadow?: boolean
  children: ReactNode
}

/** Desenha muitas peças iguais em uma única chamada à placa de vídeo. */
export default function Instanced({
  geometry,
  positions,
  variation = 0,
  castShadow = false,
  children,
}: Props) {
  const mesh = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const target = mesh.current
    if (!target) return
    const matrix = new Matrix4()
    const color = new Color()
    const random = seededRandom(97)
    positions.forEach((position, i) => {
      target.setMatrixAt(i, matrix.makeTranslation(...position))
      if (variation) target.setColorAt(i, color.setScalar(1 - random() * variation))
    })
    target.instanceMatrix.needsUpdate = true
    if (target.instanceColor) target.instanceColor.needsUpdate = true
    target.computeBoundingSphere()
  }, [positions, variation])

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, positions.length]}
      castShadow={castShadow}
      receiveShadow
    >
      {children}
    </instancedMesh>
  )
}
