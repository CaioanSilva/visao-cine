import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
} from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

const SEGMENTS = 40
const RINGS = 8

const signedPower = (value: number, power: number) =>
  Math.sign(value) * Math.abs(value) ** power

/** Caixa com UV em metros, para as texturas manterem a escala real. */
export function box(width: number, height: number, depth: number) {
  const geometry = new BoxGeometry(width, height, depth)
  const uv = geometry.attributes.uv
  const faces = [
    [depth, height],
    [depth, height],
    [width, depth],
    [width, depth],
    [width, height],
    [width, height],
  ]
  for (let i = 0; i < uv.count; i++) {
    const [u, v] = faces[Math.floor(i / 4)]
    uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v)
  }
  return geometry
}

/** Almofada: superelipsoide com cantos arredondados e face estufada.
    `corner` menor = mais quadrada; `puff` maior = mais estufada. */
function pillow(
  [width, height, depth]: [number, number, number],
  { corner = 0.4, puff = 0.55, curve = 0 },
) {
  const geometry: BufferGeometry = new SphereGeometry(1, SEGMENTS, RINGS)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    // Polo da esfera no eixo z, o da espessura.
    const pole = Math.asin(Math.max(-1, Math.min(1, position.getY(i))))
    const angle = Math.atan2(position.getZ(i), position.getX(i))
    // Aproxima os pontos dos cantos, onde a curva precisa de mais detalhe.
    const around = angle + 0.19 * Math.sin(4 * angle)
    const cos = Math.cos(around)
    const sin = Math.sin(around)
    const n = 2 / corner
    const reach = (Math.abs(cos) ** n + Math.abs(sin) ** n) ** (-1 / n)
    const ring = Math.max(0, Math.cos(pole)) ** puff
    const x = (width / 2) * ring * reach * cos
    const y = (height / 2) * ring * reach * sin
    const z = (depth / 2) * signedPower(Math.sin(pole), puff)
    position.setXYZ(i, x, y, z - curve * x * x)
  }
  geometry.deleteAttribute('normal')
  geometry.deleteAttribute('uv')
  const smooth = mergeVertices(geometry, 1e-4)
  smooth.computeVertexNormals()
  // A troca de eixos inverte as faces; garante que a normal aponte para fora.
  const normal = smooth.attributes.normal
  const p = smooth.attributes.position
  let outward = 0
  for (let i = 0; i < p.count; i++) {
    outward += p.getX(i) * normal.getX(i) + p.getY(i) * normal.getY(i)
  }
  if (outward < 0) {
    const index = smooth.index!
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i)
      index.setX(i, index.getX(i + 2))
      index.setX(i + 2, a)
    }
    smooth.computeVertexNormals()
  }
  const uv: number[] = []
  for (let i = 0; i < p.count; i++) uv.push(p.getX(i), p.getY(i))
  smooth.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  return smooth
}

const LEAN = 0.2

/** Poltrona voltada para a tela (-z), com origem no piso sob os olhos. */
function createSeat() {
  const backrest = [
    pillow([0.49, 0.56, 0.15], { curve: 0.5 }).translate(0, 0.27, 0),
    pillow([0.47, 0.25, 0.14], { curve: 0.5 }).translate(0, 0.65, -0.01),
  ].map((part) => part.rotateX(LEAN).translate(0, 0.42, 0.13))

  const cushion = pillow([0.49, 0.52, 0.17], { corner: 0.35 })
    .rotateX(-Math.PI / 2 + 0.07)
    .translate(0, 0.42, -0.14)

  const shell = mergeGeometries([
    pillow([0.53, 0.9, 0.075], { corner: 0.24, puff: 0.2, curve: 0.5 }),
    // Relevo da carcaça, visto por quem senta atrás.
    pillow([0.41, 0.66, 0.03], { corner: 0.24, puff: 0.2, curve: 0.5 }).translate(
      0,
      0.03,
      0.034,
    ),
  ])
    .translate(0, 0.33, 0.07)
    .rotateX(LEAN)
    .translate(0, 0.42, 0.13)

  const pan = box(0.48, 0.05, 0.46).translate(0, 0.33, -0.12)
  const foot = box(0.36, 0.3, 0.07).translate(0, 0.15, 0.1)

  return {
    backrest: mergeGeometries(backrest),
    cushion,
    shell,
    base: mergeGeometries([pan, foot]),
  }
}

/** Braço compartilhado entre poltronas, com porta-copos na ponta. */
function createArmrest() {
  const top = pillow([0.085, 0.46, 0.06], { corner: 0.4, puff: 0.4 })
    .rotateX(-Math.PI / 2)
    .translate(0, 0.63, -0.1)
  const support = box(0.045, 0.6, 0.3).translate(0, 0.3, -0.02)
  const cup = new CylinderGeometry(0.046, 0.038, 0.09, 18, 1, true).translate(
    0,
    0.6,
    -0.36,
  )
  const cupBottom = new CylinderGeometry(0.038, 0.038, 0.01, 18).translate(0, 0.56, -0.36)
  const rim = new TorusGeometry(0.048, 0.011, 8, 22)
    .rotateX(Math.PI / 2)
    .translate(0, 0.645, -0.36)
  return mergeGeometries([top, support, cup, cupBottom, rim])
}

/** Painel acústico de parede: base inclinada junto à escada e borda chanfrada. */
export function wallPanel(
  z0: number,
  z1: number,
  bottom0: number,
  bottom1: number,
  top: number,
) {
  const shape = new Shape()
  shape.moveTo(z0, bottom0)
  shape.lineTo(z1, bottom1)
  shape.lineTo(z1, top)
  shape.lineTo(z0, top)
  shape.closePath()
  return new ExtrudeGeometry(shape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 3,
  })
}

/** Cortina com pregas verticais. */
export function curtain(width: number, height: number) {
  const segments = Math.round(width * 40)
  const geometry = new PlaneGeometry(width, height, segments, 1)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    position.setZ(i, Math.sin(x * 32) * 0.05 + Math.sin(x * 13 + 1) * 0.03)
  }
  geometry.computeVertexNormals()
  return geometry
}

let parts: (ReturnType<typeof createSeat> & { armrest: BufferGeometry }) | undefined

export const seatParts = () => (parts ??= { ...createSeat(), armrest: createArmrest() })
