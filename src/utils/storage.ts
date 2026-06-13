import type { Room, EchoWall } from '@/types'

const STORAGE_KEY = 'party_topic_bag_rooms'
const ECHO_WALL_KEY = 'party_topic_bag_echo_walls'

export function getRooms(): Room[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveRooms(rooms: Room[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rooms))
}

export function getRoomById(id: string): Room | undefined {
  return getRooms().find(room => room.id === id)
}

export function getRoomByCode(code: string): Room | undefined {
  return getRooms().find(room => room.code === code)
}

export function saveRoom(room: Room): void {
  const rooms = getRooms()
  const index = rooms.findIndex(r => r.id === room.id)
  if (index >= 0) {
    rooms[index] = room
  } else {
    rooms.push(room)
  }
  saveRooms(rooms)
}

export function deleteRoom(id: string): void {
  const rooms = getRooms().filter(room => room.id !== id)
  saveRooms(rooms)
}

export function getEchoWalls(): EchoWall[] {
  try {
    const data = localStorage.getItem(ECHO_WALL_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function saveEchoWalls(echoWalls: EchoWall[]): void {
  localStorage.setItem(ECHO_WALL_KEY, JSON.stringify(echoWalls))
}

export function getEchoWallById(id: string): EchoWall | undefined {
  return getEchoWalls().find(wall => wall.id === id)
}

export function getEchoWallByRoomId(roomId: string): EchoWall | undefined {
  return getEchoWalls().find(wall => wall.roomId === roomId)
}

export function saveEchoWall(echoWall: EchoWall): void {
  const walls = getEchoWalls()
  const index = walls.findIndex(w => w.id === echoWall.id)
  if (index >= 0) {
    walls[index] = echoWall
  } else {
    walls.push(echoWall)
  }
  saveEchoWalls(walls)
}

export function deleteEchoWall(id: string): void {
  const walls = getEchoWalls().filter(wall => wall.id !== id)
  saveEchoWalls(walls)
}

export function cleanExpiredEchoWalls(): void {
  const now = new Date()
  const walls = getEchoWalls().filter(wall => new Date(wall.expiresAt) > now)
  saveEchoWalls(walls)
}
