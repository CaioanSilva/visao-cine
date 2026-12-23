import movies from '../data/movies.json'
import rooms from '../data/rooms.json'
import seats from '../data/seats.json'

export { movies }

export function findSession(sessionId: string | undefined) {
  for (const movie of movies) {
    const session = movie.sessions.find((s) => s.id === sessionId)
    if (!session) continue
    const room = rooms.find((r) => r.id === session.roomId)
    if (!room) return undefined
    const occupiedBySession: Record<string, string[]> = seats.occupiedBySession
    const accessibleByRoom: Record<string, string[]> = seats.accessible
    return {
      movie,
      session,
      room,
      occupied: new Set(occupiedBySession[session.id]),
      accessible: new Set(accessibleByRoom[room.id]),
    }
  }
}
