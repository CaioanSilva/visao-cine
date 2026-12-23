export interface Session {
  id: string
  time: string
  roomId: string
  format: string
  price: number
}

export interface Movie {
  id: string
  title: string
  genre: string
  durationMin: number
  rating: string
  synopsis: string
  colors: string[]
  poster: string
  sessions: Session[]
}

export interface RoomGeometry {
  seatSpacing: number
  rowSpacing: number
  firstRowDistance: number
  rowRise: number
  eyeHeight: number
  screenWidth: number
  screenHeight: number
  screenBottom: number
}

export interface Room {
  id: string
  name: string
  rows: string[]
  seatsPerRow: number
  geometry: RoomGeometry
}

export interface CartSeat {
  sessionId: string
  seatId: string
  price: number
}
