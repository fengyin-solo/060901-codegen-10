import { ref, computed, onMounted } from 'vue'
import type { EchoWall, EchoQuote, Room, Topic } from '@/types'
import { 
  getEchoWalls, getEchoWallById, getEchoWallByRoomId, 
  saveEchoWall, deleteEchoWall, cleanExpiredEchoWalls 
} from '@/utils/storage'
import { generateId, addDays } from '@/utils/helpers'

export function useEchoWall() {
  const echoWalls = ref<EchoWall[]>([])
  const currentEchoWall = ref<EchoWall | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const loadEchoWalls = () => {
    cleanExpiredEchoWalls()
    echoWalls.value = getEchoWalls().sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }

  const createEchoWallFromRoom = (room: Room): EchoWall => {
    const now = new Date()
    const expiresAt = addDays(now, 7)

    const quotes: EchoQuote[] = room.topics
      .filter((t: Topic) => t.isFlipped)
      .map((t: Topic) => ({
        id: generateId(),
        content: t.content,
        type: t.type,
        color: t.color,
        createdAt: t.createdAt
      }))

    const echoWall: EchoWall = {
      id: generateId(),
      roomId: room.id,
      roomName: room.name,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      quotes,
      totalTopics: room.topics.length,
      totalMembers: room.members.length
    }

    const existing = getEchoWallByRoomId(room.id)
    if (existing) {
      echoWall.id = existing.id
      echoWall.createdAt = existing.createdAt
    }

    saveEchoWall(echoWall)
    loadEchoWalls()

    return echoWall
  }

  const loadEchoWall = (id: string): boolean => {
    const wall = getEchoWallById(id)
    if (wall) {
      currentEchoWall.value = wall
      return true
    }
    error.value = '回音墙不存在'
    return false
  }

  const loadEchoWallByRoomId = (roomId: string): boolean => {
    const wall = getEchoWallByRoomId(roomId)
    if (wall) {
      currentEchoWall.value = wall
      return true
    }
    return false
  }

  const removeEchoWall = (id: string): boolean => {
    deleteEchoWall(id)
    loadEchoWalls()
    if (currentEchoWall.value?.id === id) {
      currentEchoWall.value = null
    }
    return true
  }

  const hasEchoWallForRoom = (roomId: string): boolean => {
    return !!getEchoWallByRoomId(roomId)
  }

  const activeEchoWalls = computed(() => {
    const now = new Date()
    return echoWalls.value.filter(w => new Date(w.expiresAt) > now)
  })

  onMounted(() => {
    loadEchoWalls()
  })

  return {
    echoWalls,
    currentEchoWall,
    loading,
    error,
    activeEchoWalls,
    loadEchoWalls,
    createEchoWallFromRoom,
    loadEchoWall,
    loadEchoWallByRoomId,
    removeEchoWall,
    hasEchoWallForRoom
  }
}
