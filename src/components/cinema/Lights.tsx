import { Environment, Lightformer } from '@react-three/drei'
import { useMemo } from 'react'
import { Object3D } from 'three'
import { sconcePositions } from './Hall'
import type { Hall } from './layout'

/** Luzes da sala antes da sessão: arandelas quentes, forro suave e reflexo da tela. */
export default function Lights({ hall }: { hall: Hall }) {
  const target = useMemo(() => {
    const object = new Object3D()
    object.position.set(0, 1.4, 10.5)
    return object
  }, [])
  // Uma luz a cada duas arandelas basta; os fachos já estão desenhados na parede.
  const lamps = useMemo(
    () => sconcePositions(hall).filter((_, i) => (i % 5) % 2 === 0),
    [hall],
  )

  return (
    <>
      <hemisphereLight args={['#ffeddc', '#a09a98', 1.5]} />
      <primitive object={target} />
      <spotLight
        target={target}
        position={[0, hall.ceiling - 0.2, 7.5]}
        angle={1.3}
        penumbra={1}
        decay={1.2}
        intensity={42}
        color="#ffe8cf"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      />
      {lamps.map(([x, y, z], i) => (
        <pointLight
          key={i}
          position={[x - Math.sign(x) * 0.95, y, z]}
          color="#ffc894"
          intensity={13}
          distance={11}
          decay={1.8}
        />
      ))}
      <pointLight position={[0, 3.6, 1.8]} color="#cfdcff" intensity={7} decay={1.7} />

      {/* Reflexos nos plásticos e metais, gerados aqui mesmo, sem baixar imagens */}
      <Environment frames={1} resolution={64} environmentIntensity={0.5}>
        <Lightformer position={[0, 3, -8]} scale={[11, 4.6, 1]} intensity={2} />
        <Lightformer
          position={[0, 7, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 10, 1]}
          color="#ffe2c0"
          intensity={0.7}
        />
        {[-1, 1].map((side) => (
          <Lightformer
            key={side}
            position={[side * 7, 2, 0]}
            rotation={[0, (-side * Math.PI) / 2, 0]}
            scale={[12, 1, 1]}
            color="#ff9a70"
            intensity={1}
          />
        ))}
      </Environment>
    </>
  )
}
