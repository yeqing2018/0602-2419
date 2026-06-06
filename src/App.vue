<template>
  <div class="game-container">
    <header class="game-header">
      <h1 class="game-title">🎱 九球台球</h1>
      <p class="game-subtitle">双人回合竞技</p>
    </header>

    <div class="game-layout">
      <aside class="player-panel left">
        <PlayerInfo
          :player="players[0]"
          :is-active="currentPlayerId === 1"
        />
      </aside>

      <main class="game-main">
        <div class="game-controls" v-if="!gameStarted">
          <button class="btn-start" @click="startGame">
            🎮 开始游戏
          </button>
          <div class="rules-info">
            <h3>游戏规则</h3>
            <ul>
              <li>• 按号码顺序击球，1号球在前</li>
              <li>• 白球必须先碰到台面最小编号球</li>
              <li>• 9号球合法入袋直接获胜</li>
              <li>• 犯规对方获得自由球</li>
              <li>• 拖动球杆调整方向和力度</li>
            </ul>
          </div>
        </div>

        <PoolTable
          v-if="gameStarted"
          :balls="balls"
          :is-aiming="isAiming"
          :is-free-ball="isFreeBall"
          :lowest-ball-id="lowestBallId"
          @shoot="handleShoot"
          @place-cue-ball="handlePlaceCueBall"
        />

        <div class="game-info-bar" v-if="gameStarted && !isGameOver">
          <div class="target-ball">
            <span class="label">目标球:</span>
            <span class="ball-indicator" :style="{ backgroundColor: targetBallColor }">
              {{ lowestBallId || '-' }}
            </span>
          </div>
          <div class="game-status">
            {{ gameMessage }}
          </div>
          <button class="btn-reset" @click="resetGame">
            🔄 重新开始
          </button>
        </div>
      </main>

      <aside class="player-panel right">
        <PlayerInfo
          :player="players[1]"
          :is-active="currentPlayerId === 2"
        />
      </aside>
    </div>

    <GameMessage
      :message="toastMessage"
      :type="toastType"
    />

    <GameOverModal
      :show="showGameOver"
      :winner-id="winnerId"
      :winner-name="winnerName"
      :scores="scores"
      @restart="resetGame"
      @close="showGameOver = false"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import PoolTable from './components/PoolTable.vue'
import PlayerInfo from './components/PlayerInfo.vue'
import GameMessage from './components/GameMessage.vue'
import GameOverModal from './components/GameOverModal.vue'
import { GameEngine } from './game/GameEngine.js'
import { BALL_COLORS } from './game/physics.js'

let gameEngine = null

const gameStarted = ref(false)
const showGameOver = ref(false)
const balls = ref([])
const isAiming = ref(false)
const isFreeBall = ref(false)
const isGameOver = ref(false)
const gameMessage = ref('')
const toastMessage = ref('')
const toastType = ref('info')
const currentPlayerId = ref(1)
const winnerId = ref(1)
const winnerName = ref('')

const players = reactive([
  { id: 1, name: '玩家1', score: 0, pocketedBalls: [] },
  { id: 2, name: '玩家2', score: 0, pocketedBalls: [] }
])

const lowestBallId = computed(() => {
  const activeBalls = balls.value.filter(b => !b.pocketed && b.id !== 0)
  if (activeBalls.length === 0) return null
  return activeBalls.reduce((min, b) => b.id < min.id ? b : min).id
})

const targetBallColor = computed(() => {
  return BALL_COLORS[lowestBallId.value] || '#cccccc'
})

const scores = computed(() => [players[0].score, players[1].score])

let toastTimer = null

const showToast = (message, type = 'info', duration = 3000) => {
  toastMessage.value = message
  toastType.value = type
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, duration)
}

const updateGameState = (state) => {
  balls.value = [...state.balls]
  const rules = state.rules
  
  isAiming.value = rules.gameState === 'aiming'
  isFreeBall.value = rules.isFreeBall
  isGameOver.value = rules.isGameOver
  currentPlayerId.value = rules.currentPlayer
  gameMessage.value = rules.message

  players[0].score = rules.players[0].score
  players[0].pocketedBalls = [...rules.players[0].pocketedBalls]
  players[1].score = rules.players[1].score
  players[1].pocketedBalls = [...rules.players[1].pocketedBalls]

  if (isGameOver.value && rules.winner) {
    winnerId.value = rules.winner
    const winner = rules.players.find(p => p.id === rules.winner)
    winnerName.value = winner ? winner.name : ''
    showGameOver.value = true
  }
}

const handleGameStateChange = (result) => {
  if (result.isWin) {
    showToast('🎉 恭喜获胜！', 'success', 5000)
  } else if (result.isFoul) {
    showToast('⚠️ 犯规！对方获得自由球', 'warning', 3000)
  } else if (result.continueTurn) {
    showToast('✨ 好球！继续击球', 'success', 2000)
  }
}

const startGame = () => {
  if (!gameEngine) {
    gameEngine = new GameEngine()
    gameEngine.setOnUpdate(updateGameState)
    gameEngine.setOnGameStateChange(handleGameStateChange)
  }
  gameEngine.startGame()
  gameStarted.value = true
  showGameOver.value = false
  showToast('游戏开始！玩家1先击球', 'info', 2000)
}

const resetGame = () => {
  if (gameEngine) {
    gameEngine.resetGame()
  }
  showGameOver.value = false
  showToast('新游戏开始！', 'info', 2000)
}

const handleShoot = (angle, power) => {
  if (gameEngine) {
    gameEngine.shoot(angle, power)
  }
}

const handlePlaceCueBall = (x, y) => {
  if (gameEngine) {
    const success = gameEngine.placeCueBall(x, y)
    if (success) {
      showToast('白球已放置，现在可以击球了', 'success', 1500)
    } else {
      showToast('无法在此处放置白球', 'error', 1500)
    }
  }
}

onMounted(() => {
  gameEngine = new GameEngine()
  gameEngine.setOnUpdate(updateGameState)
  gameEngine.setOnGameStateChange(handleGameStateChange)
  balls.value = gameEngine.getBalls()
})

onUnmounted(() => {
  if (gameEngine) {
    gameEngine.stopAnimation()
  }
  if (toastTimer) {
    clearTimeout(toastTimer)
  }
})
</script>

<style scoped>
.game-container {
  width: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  color: white;
}

.game-header {
  text-align: center;
  margin-bottom: 20px;
}

.game-title {
  font-size: 36px;
  font-weight: bold;
  margin: 0;
  background: linear-gradient(135deg, #ffd700, #ff8c00);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.game-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.6);
  margin: 5px 0 0 0;
}

.game-layout {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  justify-content: center;
  flex-wrap: wrap;
  width: 100%;
  max-width: 1400px;
}

.player-panel {
  flex-shrink: 0;
}

.game-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.game-controls {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
  padding: 60px 40px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.1);
}

.btn-start {
  padding: 18px 50px;
  font-size: 20px;
  font-weight: bold;
  color: white;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}

.btn-start:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 35px rgba(102, 126, 234, 0.5);
}

.rules-info {
  text-align: center;
  max-width: 400px;
}

.rules-info h3 {
  font-size: 20px;
  color: #ffd700;
  margin-bottom: 15px;
}

.rules-info ul {
  list-style: none;
  padding: 0;
  text-align: left;
}

.rules-info li {
  padding: 8px 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  line-height: 1.6;
}

.game-info-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  max-width: 900px;
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  gap: 20px;
}

.target-ball {
  display: flex;
  align-items: center;
  gap: 10px;
}

.target-ball .label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.ball-indicator {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
  color: #000;
  border: 3px solid #ffd700;
  box-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}

.game-status {
  flex: 1;
  text-align: center;
  font-size: 16px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
}

.btn-reset {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: bold;
  color: white;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-reset:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
}

@media (max-width: 1200px) {
  .game-layout {
    flex-direction: column;
    align-items: center;
  }

  .player-panel {
    order: 2;
    width: 100%;
    max-width: 600px;
  }

  .player-panel.left {
    order: 1;
  }

  .game-main {
    order: 2;
    width: 100%;
  }

  .player-panel.right {
    order: 3;
  }

  .player-info {
    min-width: auto;
  }
}

@media (max-width: 768px) {
  .game-title {
    font-size: 28px;
  }

  .game-info-bar {
    flex-direction: column;
    gap: 10px;
  }

  .game-status {
    order: -1;
  }
}
</style>
