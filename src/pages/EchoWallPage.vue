<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useEchoWall } from '@/composables/useEchoWall'
import { TOPIC_EMOJIS, TOPIC_COLORS } from '@/types'
import type { EchoWall, EchoQuote } from '@/types'
import { formatDate, getDaysRemaining } from '@/utils/helpers'

const router = useRouter()
const { activeEchoWalls, loadEchoWalls, removeEchoWall } = useEchoWall()

const expandedWallId = ref<string | null>(null)
const showDeleteConfirm = ref(false)
const wallToDelete = ref<string | null>(null)

onMounted(() => {
  loadEchoWalls()
})

const goBack = () => {
  router.push('/')
}

const toggleExpand = (wallId: string) => {
  if (expandedWallId.value === wallId) {
    expandedWallId.value = null
  } else {
    expandedWallId.value = wallId
  }
}

const confirmDelete = (wallId: string) => {
  wallToDelete.value = wallId
  showDeleteConfirm.value = true
}

const handleDelete = () => {
  if (wallToDelete.value) {
    removeEchoWall(wallToDelete.value)
    if (expandedWallId.value === wallToDelete.value) {
      expandedWallId.value = null
    }
  }
  showDeleteConfirm.value = false
  wallToDelete.value = null
}

const cancelDelete = () => {
  showDeleteConfirm.value = false
  wallToDelete.value = null
}

const getQuoteTypeBadge = (quote: EchoQuote) => {
  return `${TOPIC_EMOJIS[quote.type]} ${quote.type}`
}

const getExpirationLabel = (expiresAt: string) => {
  const days = getDaysRemaining(expiresAt)
  if (days <= 1) return '即将过期'
  if (days <= 3) return `${days}天后过期`
  return `${days}天后过期`
}

const totalQuotesCount = computed(() => {
  return activeEchoWalls.value.reduce((sum, wall) => sum + wall.quotes.length, 0)
})
</script>

<template>
  <div class="echo-wall-page min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-20 left-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl"></div>
      <div class="absolute bottom-20 right-10 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl"></div>
      <div class="absolute top-1/2 left-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
    </div>

    <div class="relative z-10 max-w-5xl mx-auto px-4 py-8">
      <div class="flex items-center justify-between mb-8">
        <button 
          class="flex items-center gap-2 text-white/70 hover:text-white transition-colors"
          @click="goBack"
        >
          <span>←</span>
          <span>返回首页</span>
        </button>
        
        <div class="text-center">
          <div class="inline-flex items-center gap-2 mb-1">
            <span class="text-2xl">🎭</span>
            <h1 class="text-2xl md:text-3xl font-bold text-white">匿名回音墙</h1>
          </div>
          <p class="text-white/50 text-sm">只显示内容，不署名，聚会结束后的语录沉淀</p>
        </div>
        
        <div class="w-24"></div>
      </div>

      <div v-if="activeEchoWalls.length === 0" class="text-center py-24">
        <div class="text-7xl mb-6 animate-pulse">🪞</div>
        <h2 class="text-2xl font-bold text-white mb-3">回音墙还是空的</h2>
        <p class="text-white/60 mb-8 max-w-md mx-auto">
          完成一场聚会游戏后，聊过的话题会自动匿名沉淀在这里<br>
          7天后自动消失，留下短暂而美好的回忆
        </p>
        <button 
          class="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all"
          @click="goBack"
        >
          🎒 去创建一场聚会
        </button>
      </div>

      <div v-else>
        <div class="bg-white/5 backdrop-blur-md rounded-2xl p-6 mb-8 border border-white/10">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div class="text-3xl font-bold text-white mb-1">{{ totalQuotesCount }}</div>
              <div class="text-white/60 text-sm">条匿名语录已沉淀</div>
            </div>
            <div class="flex items-center gap-6">
              <div class="text-center">
                <div class="text-2xl font-bold text-purple-300">{{ activeEchoWalls.length }}</div>
                <div class="text-white/50 text-xs">场聚会</div>
              </div>
              <div class="h-10 w-px bg-white/10"></div>
              <div class="text-sm text-white/60">
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                  <span>7天后自动过期</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-4">
          <div 
            v-for="wall in activeEchoWalls" 
            :key="wall.id"
            class="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden transition-all duration-300"
            :class="{ 'ring-2 ring-purple-500/50': expandedWallId === wall.id }"
          >
            <div 
              class="p-6 cursor-pointer hover:bg-white/5 transition-colors"
              @click="toggleExpand(wall.id)"
            >
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-3 mb-2">
                    <h3 class="text-xl font-bold text-white truncate">
                      🎒 {{ wall.roomName }}
                    </h3>
                    <span 
                      class="text-xs px-2 py-1 rounded-full shrink-0"
                      :class="{
                        'bg-red-500/20 text-red-300': getDaysRemaining(wall.expiresAt) <= 1,
                        'bg-orange-500/20 text-orange-300': getDaysRemaining(wall.expiresAt) > 1 && getDaysRemaining(wall.expiresAt) <= 3,
                        'bg-yellow-500/20 text-yellow-300': getDaysRemaining(wall.expiresAt) > 3
                      }"
                    >
                      ⏰ {{ getExpirationLabel(wall.expiresAt) }}
                    </span>
                  </div>
                  <div class="flex flex-wrap gap-4 text-sm text-white/50">
                    <span>📅 {{ formatDate(wall.createdAt) }}</span>
                    <span>👥 {{ wall.totalMembers }} 人参与</span>
                    <span>🎯 聊了 {{ wall.quotes.length }} / {{ wall.totalTopics }} 个话题</span>
                  </div>
                </div>
                
                <div class="flex items-center gap-3 shrink-0">
                  <div class="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                    <span class="text-2xl font-bold text-white">{{ wall.quotes.length }}</span>
                  </div>
                  <button 
                    class="w-10 h-10 rounded-full bg-white/10 hover:bg-red-500/30 hover:text-red-300 text-white/50 flex items-center justify-center transition-all"
                    @click.stop="confirmDelete(wall.id)"
                  >
                    🗑️
                  </button>
                  <div 
                    class="text-white/50 transition-transform duration-300"
                    :class="{ 'rotate-180': expandedWallId === wall.id }"
                  >
                    ▼
                  </div>
                </div>
              </div>
            </div>

            <div 
              class="overflow-hidden transition-all duration-300"
              :class="{ 'max-h-[5000px]': expandedWallId === wall.id, 'max-h-0': expandedWallId !== wall.id }"
            >
              <div class="px-6 pb-6">
                <div class="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-6"></div>
                
                <div v-if="wall.quotes.length === 0" class="text-center py-8">
                  <div class="text-4xl mb-2">😅</div>
                  <p class="text-white/50">这场聚会还没有聊过话题</p>
                </div>
                
                <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div 
                    v-for="(quote, index) in wall.quotes" 
                    :key="quote.id"
                    class="group bg-white/5 rounded-xl p-5 border-l-4 transition-all hover:bg-white/10 hover:shadow-lg"
                    :style="{ borderLeftColor: quote.color }"
                  >
                    <div class="relative">
                      <div 
                        class="absolute -top-2 -right-2 w-10 h-10 rounded-full flex items-center justify-center text-lg opacity-30 group-hover:opacity-60 transition-opacity"
                        :style="{ backgroundColor: quote.color + '30' }"
                      >
                        {{ index + 1 }}
                      </div>
                      
                      <div class="flex items-center gap-2 mb-3">
                        <span 
                          class="px-2 py-1 rounded-lg text-xs font-medium text-white"
                          :style="{ backgroundColor: quote.color }"
                        >
                          {{ getQuoteTypeBadge(quote) }}
                        </span>
                        <span class="text-xs text-white/30">
                          {{ formatDate(quote.createdAt) }}
                        </span>
                      </div>
                      
                      <p class="text-white/90 font-medium leading-relaxed pr-8">
                        "{{ quote.content }}"
                      </p>
                      
                      <div class="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                        <span class="text-xs text-white/30 flex items-center gap-1">
                          🎭 匿名朋友
                        </span>
                        <div 
                          class="text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                          :style="{ color: TOPIC_COLORS[quote.type] }"
                        >
                          {{ TOPIC_EMOJIS[quote.type] }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="mt-8 text-center">
                  <div class="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-white/5">
                    <span class="text-2xl">✨</span>
                    <span class="text-white/50 text-sm">
                      以上 {{ wall.quotes.length }} 条语录已匿名保存，将在 
                      <span class="text-white/80">{{ getDaysRemaining(wall.expiresAt) }}</span> 天后消失
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div 
      v-if="showDeleteConfirm"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      @click.self="cancelDelete"
    >
      <div class="bg-slate-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-white/10">
        <div class="text-center">
          <div class="text-5xl mb-4">🗑️</div>
          <h3 class="text-xl font-bold text-white mb-2">删除这面回音墙？</h3>
          <p class="text-white/60 text-sm mb-6">
            删除后所有匿名语录将永久消失，无法恢复
          </p>
          
          <div class="flex gap-3">
            <button 
              class="flex-1 px-4 py-3 bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 transition-colors"
              @click="cancelDelete"
            >
              取消
            </button>
            <button 
              class="flex-1 px-4 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors"
              @click="handleDelete"
            >
              删除
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
