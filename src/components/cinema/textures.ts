import { invalidate } from '@react-three/fiber'
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

/* Todas as texturas são desenhadas aqui, em código. Nenhuma foto é usada na sala. */

type Draw = (ctx: CanvasRenderingContext2D, size: number) => void

function once<T>(create: () => T) {
  let value: T | undefined
  return () => (value ??= create())
}

// Sorteio com semente fixa: a sala fica igual a cada abertura.
export function seededRandom(seed: number) {
  let state = seed
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}

/** Textura repetível que cobre `meters` metros. */
function tile(size: number, meters: number, color: boolean, draw: Draw) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d')!, size)
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(1 / meters, 1 / meters)
  texture.anisotropy = 8
  if (color) texture.colorSpace = SRGBColorSpace
  return texture
}

function speckle(
  ctx: CanvasRenderingContext2D,
  size: number,
  amount: number,
  seed: number,
) {
  const random = seededRandom(seed)
  const image = ctx.getImageData(0, 0, size, size)
  for (let i = 0; i < image.data.length; i += 4) {
    const delta = (random() - 0.5) * amount
    for (let c = 0; c < 3; c++) image.data[i + c] += delta
  }
  ctx.putImageData(image, 0, 0)
}

/** Trama de tecido em tons claros; a cor vem do material. */
export const fabricTexture = once(() =>
  tile(256, 0.1, true, (ctx, size) => {
    ctx.fillStyle = '#d8d8d8'
    ctx.fillRect(0, 0, size, size)
    const step = 8
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const over = (x / step + y / step) % 2 === 0
        ctx.fillStyle = over ? '#e6e6e6' : '#d2d2d2'
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2)
      }
    }
    speckle(ctx, size, 26, 7)
  }),
)

export const carpetTexture = once(() =>
  tile(512, 1.4, true, (ctx, size) => {
    ctx.fillStyle = '#2b2526'
    ctx.fillRect(0, 0, size, size)
    const random = seededRandom(21)
    const colors = ['#5d1518', '#443a3a', '#1b1718', '#6d2a26']
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = colors[Math.floor(random() * colors.length)]
      ctx.fillRect(random() * size, random() * size, 2 + random() * 5, 2 + random() * 3)
    }
    speckle(ctx, size, 38, 5)
  }),
)

/** Placas acústicas do forro: 1,2 m com junta escura. */
export const ceilingTexture = once(() =>
  tile(512, 2.4, true, (ctx, size) => {
    const random = seededRandom(3)
    const half = size / 2
    for (const [x, y] of [
      [0, 0],
      [half, 0],
      [0, half],
      [half, half],
    ]) {
      const tone = 108 + Math.floor(random() * 14)
      ctx.fillStyle = `rgb(${tone}, ${tone - 2}, ${tone - 5})`
      ctx.fillRect(x, y, half, half)
    }
    for (let i = 0; i < 2200; i++) {
      ctx.fillStyle = 'rgba(30, 26, 24, 0.35)'
      ctx.fillRect(random() * size, random() * size, 1.6, 1.6)
    }
    ctx.strokeStyle = '#1b1816'
    ctx.lineWidth = 5
    ctx.strokeRect(0, 0, half, half)
    ctx.strokeRect(half, half, half, half)
    ctx.strokeRect(0, 0, size, size)
    speckle(ctx, size, 16, 11)
  }),
)

/** Halo redondo, somado à cena para simular o brilho de uma lâmpada. */
export const haloTexture = once(() => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, 'rgba(255, 246, 228, 1)')
  gradient.addColorStop(0.12, 'rgba(255, 226, 186, 0.6)')
  gradient.addColorStop(0.4, 'rgba(255, 190, 140, 0.14)')
  gradient.addColorStop(1, 'rgba(255, 170, 120, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
})

/** Facho da arandela na parede, para cima e para baixo. */
export const washTexture = once(() => {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(128, 256)
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 128; x++) {
      const v = Math.abs(y - 127.5) / 127.5
      const u = Math.abs(x - 63.5) / 63.5
      const width = 0.16 + 0.75 * Math.sqrt(v)
      const across = Math.max(0, 1 - (u / width) ** 2)
      const along = (1 - v) ** 1.7
      const i = (y * 128 + x) * 4
      image.data[i] = 255
      image.data[i + 1] = 196
      image.data[i + 2] = 150
      image.data[i + 3] = 255 * across * across * along
    }
  }
  ctx.putImageData(image, 0, 0)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
})

export const exitSignTexture = once(() => {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 96
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#0b8f4d'
  ctx.fillRect(0, 0, 256, 96)
  ctx.fillStyle = '#eafff2'
  ctx.font = 'bold 60px Roboto, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('SAÍDA', 128, 51)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
})

/** Quadro projetado na tela: a arte do filme com o título, como em um trailer. */
export function createScreenTexture(title: string, poster: string) {
  const width = 1434
  const height = 600
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8

  const draw = (image?: HTMLImageElement) => {
    ctx.fillStyle = '#14213d'
    ctx.fillRect(0, 0, width, height)
    if (image) {
      const scaled = (image.naturalHeight * width) / image.naturalWidth
      ctx.drawImage(image, 0, (height - scaled) * 0.36, width, scaled)
    }
    const shade = ctx.createLinearGradient(0, height * 0.45, 0, height)
    shade.addColorStop(0, 'rgba(8, 10, 20, 0)')
    shade.addColorStop(1, 'rgba(8, 10, 20, 0.85)')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.font = 'bold 92px Roboto, sans-serif'
    ctx.fillText(title, width / 2, 505, width - 120)
    ctx.font = '32px Roboto, sans-serif'
    ctx.fillText('Visão Cine · tela de demonstração', width / 2, 558)
    texture.needsUpdate = true
    invalidate()
  }

  draw()
  const image = new Image()
  image.onload = () => draw(image)
  image.src = poster
  return texture
}
