<template>
  <div class="app-container">
    <div v-if="gameState === 'menu'" class="menu-screen">
      <div class="menu-header">
        <h1 class="game-title">🎱 台球九球</h1>
        <p class="game-subtitle">体验最真实的台球竞技</p>
      </div>

      <div class="mode-selection">
        <h2 class="section-title">选择游戏模式</h2>
        <div class="mode-grid">
          <div
            class="mode-card"
            :class="{ active: selectedMode === 'nine-ball' }"
            @click="selectedMode = 'nine-ball'"
          >
            <div class="mode-icon">9️⃣</div>
            <div class="mode-name">九球模式</div>
            <div class="mode-desc">按顺序1-9击球，9号球入袋获胜</div>
          </div>
          <div
            class="mode-card"
            :class="{ active: selectedMode === 'ten-ball' }"
            @click="selectedMode = 'ten-ball'"
          >
            <div class="mode-icon">🔟</div>
            <div class="mode-name">十球模式</div>
            <div class="mode-desc">进阶规则，1-10顺序击球</div>
          </div>
          <div
            class="mode-card"
            :class="{ active: selectedMode === 'straight-pool' }"
            @click="selectedMode = 'straight-pool'"
          >
            <div class="mode-icon">🎯</div>
            <div class="mode-name">14-1连续</div>
            <div class="mode-desc">先达到100分获胜</div>
          </div>
          <div
            class="mode-card"
            :class="{ active: selectedMode === 'training' }"
            @click="selectedMode = 'training'"
          >
            <div class="mode-icon">💪</div>
            <div class="mode-name">训练模式</div>
            <div class="mode-desc">特定球型练习走位</div>
          </div>
          <div
            class="mode-card"
            :class="{ active: selectedMode === 'tournament' }"
            @click="selectedMode = 'tournament'"
          >
            <div class="mode-icon">🏆</div>
            <div class="mode-name">锦标赛</div>
            <div class="mode-desc">从地方赛到世界冠军</div>
          </div>
        </div>
      </div>

      <div class="training-options" v-if="selectedMode === 'training'">
        <h3 class="sub-title">选择训练类型</h3>
        <div class="training-grid">
          <div
            class="training-card"
            :class="{ active: selectedTrainingType === 'straight' }"
            @click="selectedTrainingType = 'straight'"
          >
            <div class="training-icon">➡️</div>
            <div class="training-name">直线球</div>
          </div>
          <div
            class="training-card"
            :class="{ active: selectedTrainingType === 'angle' }"
            @click="selectedTrainingType = 'angle'"
          >
            <div class="training-icon">📐</div>
            <div class="training-name">角度球</div>
          </div>
          <div
            class="training-card"
            :class="{ active: selectedTrainingType === 'bank' }"
            @click="selectedTrainingType = 'bank'"
          >
            <div class="training-icon">↩️</div>
            <div class="training-name">翻袋球</div>
          </div>
          <div
            class="training-card"
            :class="{ active: selectedTrainingType === 'combination' }"
            @click="selectedTrainingType = 'combination'"
          >
            <div class="training-icon">🔗</div>
            <div class="training-name">组合球</div>
          </div>
        </div>
      </div>

      <div class="opponent-options">
        <h3 class="sub-title">对手设置</h3>
        <div class="toggle-row">
          <span>AI对手</span>
          <label class="switch">
            <input type="checkbox" v-model="aiEnabled">
            <span class="slider"></span>
          </label>
        </div>

        <div class="ai-settings" v-if="aiEnabled && selectedMode !== 'tournament'">
          <div class="setting-group">
            <label>难度</label>
            <div class="option-buttons">
              <button
                :class="{ active: aiDifficulty === 'easy' }"
                @click="aiDifficulty = 'easy'"
              >简单</button>
              <button
                :class="{ active: aiDifficulty === 'medium' }"
                @click="aiDifficulty = 'medium'"
              >中等</button>
              <button
                :class="{ active: aiDifficulty === 'hard' }"
                @click="aiDifficulty = 'hard'"
              >困难</button>
            </div>
          </div>

          <div class="setting-group">
            <label>风格</label>
            <div class="option-buttons">
              <button
                :class="{ active: aiStyle === 'aggressive' }"
                @click="aiStyle = 'aggressive'"
              >🔥 进攻</button>
              <button
                :class="{ active: aiStyle === 'balanced' }"
                @click="aiStyle = 'balanced'"
              >⚖️ 均衡</button>
              <button
                :class="{ active: aiStyle === 'defensive' }"
                @click="aiStyle = 'defensive'"
              >🛡️ 防守</button>
            </div>
          </div>
        </div>
      </div>

      <div class="display-options">
        <h3 class="sub-title">显示设置</h3>
        <div class="toggle-row">
          <span>瞄准辅助线</span>
          <label class="switch">
            <input type="checkbox" v-model="showPrediction">
            <span class="slider"></span>
          </label>
        </div>
        <div class="toggle-row">
          <span>旋转控制</span>
          <label class="switch">
            <input type="checkbox" v-model="showSpinControl">
            <span class="slider"></span>
          </label>
        </div>
      </div>

      <button class="start-btn" @click="startGame">
        {{ selectedMode === 'tournament' ? '开始锦标赛' : '开始游戏' }}
      </button>
    </div>

    <div v-else-if="gameState === 'tournament' && !inMatch" class="tournament-screen">
      <div class="tournament-header">
        <button class="back-btn" @click="backToMenu">← 返回菜单</button>
        <h2 class="tournament-title">🏆 锦标赛模式</h2>
      </div>

      <div class="tournament-info">
        <div class="info-card">
          <div class="info-label">当前赛事</div>
          <div class="info-value">{{ tournamentInfo.levelName }}</div>
        </div>
        <div class="info-card">
          <div class="info-label">当前轮次</div>
          <div class="info-value">{{ tournamentInfo.round }} / {{ tournamentInfo.totalRounds }}</div>
        </div>
        <div class="info-card">
          <div class="info-label">累计奖金</div>
          <div class="info-value prize">¥{{ tournamentInfo.totalPrizeMoney.toLocaleString() }}</div>
        </div>
      </div>

      <div class="progress-section">
        <div class="progress-label">锦标赛进度</div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: tournamentProgress.percentage + '%' }"></div>
        </div>
        <div class="progress-text">{{ tournamentProgress.percentage }}%</div>
      </div>

      <div class="level-progress">
        <div class="level-label">本轮进度</div>
        <div class="round-dots">
          <span
            v-for="i in tournamentInfo.totalRounds"
            :key="i"
            class="round-dot"
            :class="{ completed: i <= tournamentInfo.round, current: i === tournamentInfo.round + 1 }"
          ></span>
        </div>
      </div>

      <div v-if="tournamentOpponent" class="opponent-card">
        <div class="opponent-avatar">{{ tournamentOpponent.avatar }}</div>
        <div class="opponent-details">
          <div class="opponent-name">下一个对手：{{ tournamentOpponent.name }}</div>
          <div class="opponent-desc">{{ tournamentOpponent.description }}</div>
          <div class="opponent-stats">
            <span class="stat-badge" :class="tournamentOpponent.difficulty">
              {{ tournamentOpponent.difficulty === 'easy' ? '简单' : tournamentOpponent.difficulty === 'medium' ? '中等' : '困难' }}
            </span>
            <span class="stat-badge style-badge">
              {{ tournamentOpponent.style === 'aggressive' ? '进攻型' : tournamentOpponent.style === 'defensive' ? '防守型' : '均衡型' }}
            </span>
          </div>
        </div>
      </div>

      <div class="prize-display">
        <div class="prize-label">本场奖金</div>
        <div class="prize-value">¥{{ Math.floor(tournamentInfo.prizeMoney / 3).toLocaleString() }}</div>
      </div>

      <button class="start-btn" @click="startTournamentMatch">开始比赛</button>

      <div class="tournament-history" v-if="tournamentHistory.length > 0">
        <h3 class="sub-title">比赛记录</h3>
        <div class="history-list">
          <div
            v-for="(record, idx) in tournamentHistory.slice().reverse().slice(0, 5)"
            :key="idx"
            class="history-item"
            :class="{ win: record.isWin, loss: !record.isWin }"
          >
            <span class="history-result">{{ record.isWin ? '胜' : '负' }}</span>
            <span class="history-level">{{ record.levelName }}</span>
            <span class="history-opponent">vs {{ record.opponent?.name }}</span>
            <span class="history-prize" v-if="record.isWin">+¥{{ record.prize.toLocaleString() }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="game-screen">
      <div class="game-header">
        <button class="back-btn" @click="backToMenu">← 返回菜单</button>
        <div class="mode-indicator">
          <span v-if="selectedMode === 'nine-ball'">🎱 九球模式</span>
          <span v-else-if="selectedMode === 'ten-ball'">🔟 十球模式</span>
          <span v-else-if="selectedMode === 'straight-pool'">🎯 14-1连续 (100分)</span>
          <span v-else-if="selectedMode === 'training'">💪 训练模式</span>
          <span v-else-if="selectedMode === 'tournament'">🏆 {{ tournamentInfo.levelName }} R{{ tournamentInfo.round }}</span>
        </div>
        <button class="restart-btn" @click="restartGame">🔄 重新开始</button>
      </div>

      <div class="players-bar">
        <PlayerInfo
          v-for="(player, idx) in rules.players"
          :key="idx"
          :name="player.name"
          :isActive="rules.currentPlayerIndex === idx"
          :isAI="player.isAI"
          :pocketedBalls="player.pocketedBalls || []"
          :wins="player.wins || 0"
          :score="player.score || 0"
          :showScore="selectedMode === 'straight-pool' || selectedMode === 'training'"
          :targetScore="rules.targetScore"
        />
      </div>

      <PoolTable
        :balls="balls"
        :isAiming="rules.state === gameStateEnum.AIMING && !rules.isFreeBall"
        :isFreeBall="rules.isFreeBall"
        :lowestBallId="rules.lowestBallId"
        :showPrediction="showPrediction"
        :showSpinControl="showSpinControl"
        @shoot="handleShoot"
        @placeCueBall="handlePlaceCueBall"
      />

      <div class="game-controls" v-if="selectedMode === 'training'">
        <button class="control-btn" @click="resetTrainingDrill">🔄 重置球型</button>
        <button class="control-btn" @click="nextTrainingDrill">➡️ 下一球型</button>
      </div>

      <GameMessage
        :message="gameMessage.text"
        :type="gameMessage.type"
        v-if="gameMessage.show"
      />

      <GameOverModal
        v-if="isGameOver && rules.winner"
        :winner="winner?.name || '未知'"
        :isAI="winner?.isAI || false"
        :scores="getGameScores()"
        @restart="restartGame"
        @menu="backToMenu"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import PoolTable from './components/PoolTable.vue'
import PlayerInfo from './components/PlayerInfo.vue'
import GameMessage from './components/GameMessage.vue'
import GameOverModal from './components/GameOverModal.vue'
import { GameEngine } from './game/GameEngine.js'
import { GameState } from './game/rules.js'
import { GameMode } from './game/rules.js'
import { Tournament, TournamentLevel, TournamentNames } from './game/Tournament.js'

const gameStateEnum = GameState

const gameState = ref('menu')
const selectedMode = ref('nine-ball')
const selectedTrainingType = ref('straight')
const aiEnabled = ref(true)
const aiDifficulty = ref('medium')
const aiStyle = ref('balanced')
const showPrediction = ref(true)
const showSpinControl = ref(true)

const inMatch = ref(false)

let engine = null
let gameLoopId = null

const balls = ref([])
const rules = reactive({
  state: GameState.IDLE,
  currentPlayerIndex: 0,
  players: [
    { name: '玩家1', isAI: false, pocketedBalls: [], wins: 0, score: 0 },
    { name: '玩家2', isAI: true, pocketedBalls: [], wins: 0, score: 0 }
  ],
  lowestBallId: null,
  isFreeBall: false,
  winner: null,
  targetScore: null,
  consecutiveFouls: 0,
  breakShot: true
})

const tournament = ref(null)
const tournamentInfo = computed(() => tournament.value?.getTournamentInfo() || {
  level: TournamentLevel.LOCAL,
  levelName: TournamentNames[TournamentLevel.LOCAL],
  round: 1,
  totalRounds: 3,
  wins: 0,
  losses: 0,
  totalPrizeMoney: 0,
  prizeMoney: 5000
})
const tournamentProgress = computed(() => tournament.value?.getProgress() || {
  percentage: 0,
  currentLevelProgress: 0,
  matchesCompleted: 0,
  totalMatches: 15
})
const tournamentOpponent = ref(null)
const tournamentHistory = computed(() => tournament.value?.getHistory() || [])

const gameMessage = reactive({
  show: false,
  text: '',
  type: 'info'
})

let messageTimeout = null

const showMessage = (text, type = 'info', duration = 2500) => {
  gameMessage.text = text
  gameMessage.type = type
  gameMessage.show = true
  if (messageTimeout) clearTimeout(messageTimeout)
  messageTimeout = setTimeout(() => {
    gameMessage.show = false
  }, duration)
}

const isGameOver = computed(() => rules.state === GameState.GAME_OVER)
const winner = computed(() => {
  if (isGameOver.value && rules.winner) {
    return rules.players[rules.winner]
  }
  return null
})

const updateGameState = () => {
  if (!engine) return
  rules.state = engine.rules.gameState
  rules.currentPlayerIndex = engine.rules.currentPlayer - 1
  rules.lowestBallId = engine.rules.lowestBall?.id || null
  rules.isFreeBall = engine.rules.isFreeBall
  rules.winner = engine.rules.winner ? engine.rules.winner - 1 : null
  rules.targetScore = engine.rules.targetScore
  rules.consecutiveFouls = engine.rules.consecutiveFouls
  rules.breakShot = engine.rules.breakShot

  engine.rules.players.forEach((p, idx) => {
    rules.players[idx].name = p.name
    rules.players[idx].isAI = (idx === 1 && engine.isAIGame)
    rules.players[idx].pocketedBalls = [...(p.pocketedBalls || [])]
    rules.players[idx].wins = p.wins || 0
    rules.players[idx].score = p.score || 0
  })

  balls.value = [...engine.balls]
}

const gameLoop = () => {
  if (engine) {
    updateGameState()

    if (engine.rules.gameState === GameState.AIMING && engine.isAIGame) {
      if (engine.rules.currentPlayer === 2 && !engine.animationId) {
        engine.checkAITurn().then(shot => {
          if (shot) {
            showMessage(`${engine.rules.players[1].name} 击球中...`, 'info', 1500)
          }
        })
      }
    }

    if (engine.rules.gameState === GameState.GAME_OVER && engine.rules.winner !== null) {
      handleGameOver()
    }
  }
  gameLoopId = requestAnimationFrame(gameLoop)
}

const handleGameOver = () => {
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
    gameLoopId = null
  }

  if (selectedMode.value === 'tournament' && inMatch.value) {
    const isPlayerWin = rules.winner === 0
    const scores = getGameScores()
    const result = tournament.value.recordMatch(isPlayerWin, scores)
    inMatch.value = false

    if (result.finished) {
      showMessage(`🏆 恭喜！你成为了世界冠军！总奖金 ¥${result.totalPrizeMoney.toLocaleString()}`, 'success', 5000)
    } else if (result.promoted && !result.finished) {
      showMessage(`🎉 晋级 ${result.newLevelName}！奖励 ¥${result.bonus.toLocaleString()}`, 'success', 3000)
      tournamentOpponent.value = result.nextOpponent
    } else {
      showMessage(isPlayerWin ? '✓ 本场胜利！' : '✗ 本场失败', isPlayerWin ? 'success' : 'error', 2000)
      tournamentOpponent.value = tournament.value.generateOpponent()
    }
    return
  }

  const w = winner.value
  if (w) {
    showMessage(`${w.name} 获胜！`, 'success', 3000)
  }
}

const getGameScores = () => {
  return rules.players.map(p => ({
    name: p.name,
    score: p.score || 0,
    pocketed: (p.pocketedBalls || []).length
  }))
}

const handleShoot = ({ angle, power, spinX, spinY }) => {
  if (!engine) return
  if (engine.rules.state !== GameState.AIMING) return
  if (engine.rules.isFreeBall) return

  engine.shoot(angle, power, spinX, spinY)
}

const handlePlaceCueBall = (x, y) => {
  if (!engine) return
  engine.placeCueBall(x, y)
}

const startGame = () => {
  if (selectedMode.value === 'tournament') {
    if (!tournament.value) {
      tournament.value = new Tournament()
    }
    tournamentOpponent.value = tournament.value.generateOpponent()
    gameState.value = 'tournament'
    return
  }

  initGameEngine()
  gameState.value = 'playing'
}

const startTournamentMatch = () => {
  const diff = tournamentOpponent.value?.difficulty || 'medium'
  const style = tournamentOpponent.value?.style || 'balanced'
  selectedMode.value = 'tournament'
  aiDifficulty.value = diff
  aiStyle.value = style

  initGameEngine(true, diff, style)
  if (tournamentOpponent.value) {
    rules.players[1].name = tournamentOpponent.value.name
    engine.rules.players[1].name = tournamentOpponent.value.name
  }
  inMatch.value = true
  gameState.value = 'playing'
}

const initGameEngine = (forceAI = null, forceDiff = null, forceStyle = null) => {
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
    gameLoopId = null
  }

  engine = new GameEngine()

  let mode
  switch (selectedMode.value) {
    case 'nine-ball': mode = GameMode.NINE_BALL; break
    case 'ten-ball': mode = GameMode.TEN_BALL; break
    case 'straight-pool': mode = GameMode.STRAIGHT_POOL; break
    case 'training': mode = GameMode.TRAINING; break
    case 'tournament': mode = GameMode.NINE_BALL; break
    default: mode = GameMode.NINE_BALL
  }

  engine.setGameMode(mode, selectedTrainingType.value)

  const useAI = forceAI !== null ? forceAI : aiEnabled.value
  const diff = forceDiff || aiDifficulty.value
  const style = forceStyle || aiStyle.value
  engine.setAIOpponent(useAI, diff, style)

  engine.onFoul = (message) => {
    showMessage(`⚠️ 犯规：${message}`, 'error')
  }

  engine.onPocket = (ballId, playerName) => {
    if (ballId === 0) {
      showMessage(`${playerName} 白球落袋！`, 'warning')
    } else {
      showMessage(`${playerName} 打进 ${ballId} 号球！`, 'success', 1500)
    }
  }

  engine.onSwitchTurn = (playerName) => {
    showMessage(`轮到 ${playerName}`, 'info', 1200)
  }

  engine.startGame()
  updateGameState()
  gameLoop()
  showMessage('游戏开始！', 'success', 2000)
}

const restartGame = () => {
  if (selectedMode.value === 'training') {
    engine.setGameMode(GameMode.TRAINING, selectedTrainingType.value)
    engine.startGame()
    updateGameState()
    if (!gameLoopId) gameLoop()
    showMessage('训练重置', 'info', 1500)
    return
  }

  initGameEngine()
}

const resetTrainingDrill = () => {
  if (engine) {
    engine.setGameMode(GameMode.TRAINING, selectedTrainingType.value)
    engine.startGame()
    updateGameState()
    showMessage('球型已重置', 'info', 1500)
  }
}

const nextTrainingDrill = () => {
  const types = ['straight', 'angle', 'bank', 'combination']
  const currentIdx = types.indexOf(selectedTrainingType.value)
  const nextIdx = (currentIdx + 1) % types.length
  selectedTrainingType.value = types[nextIdx]
  if (engine) {
    engine.setGameMode(GameMode.TRAINING, selectedTrainingType.value)
    engine.startGame()
    updateGameState()
    const names = { straight: '直线球', angle: '角度球', bank: '翻袋球', combination: '组合球' }
    showMessage(`切换到：${names[selectedTrainingType.value]}`, 'info', 1500)
  }
}

const backToMenu = () => {
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
    gameLoopId = null
  }
  engine = null
  inMatch.value = false
  rules.winner = null
  gameMessage.show = false
  gameState.value = 'menu'
}

onMounted(() => {
})

onUnmounted(() => {
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId)
  }
  if (messageTimeout) {
    clearTimeout(messageTimeout)
  }
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
  min-height: 100vh;
  color: white;
}

#app {
  min-height: 100vh;
}
</style>

<style scoped>
.app-container {
  min-height: 100vh;
  padding: 20px;
}

.menu-screen, .tournament-screen {
  max-width: 900px;
  margin: 0 auto;
  padding: 30px 20px;
}

.menu-header {
  text-align: center;
  margin-bottom: 40px;
}

.game-title {
  font-size: 48px;
  font-weight: bold;
  background: linear-gradient(135deg, #f5d300, #ff9500, #ff4444);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 40px rgba(245, 211, 0, 0.3);
  margin-bottom: 10px;
}

.game-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.6);
}

.section-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 16px;
  color: white;
}

.sub-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 12px;
  color: rgba(255, 255, 255, 0.9);
  margin-top: 24px;
}

.mode-selection {
  margin-bottom: 24px;
}

.mode-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
}

.mode-card {
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid transparent;
  border-radius: 12px;
  padding: 20px 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
}

.mode-card:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.mode-card.active {
  border-color: #f5d300;
  background: rgba(245, 211, 0, 0.1);
  box-shadow: 0 0 20px rgba(245, 211, 0, 0.2);
}

.mode-icon {
  font-size: 36px;
  margin-bottom: 8px;
}

.mode-name {
  font-size: 15px;
  font-weight: bold;
  margin-bottom: 4px;
}

.mode-desc {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
  line-height: 1.4;
}

.training-options {
  margin-bottom: 8px;
}

.training-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.training-card {
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid transparent;
  border-radius: 10px;
  padding: 14px 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
}

.training-card:hover {
  background: rgba(255, 255, 255, 0.1);
}

.training-card.active {
  border-color: #00ced1;
  background: rgba(0, 206, 209, 0.1);
}

.training-icon {
  font-size: 24px;
  margin-bottom: 4px;
}

.training-name {
  font-size: 12px;
  font-weight: bold;
}

.opponent-options, .display-options {
  margin-top: 20px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  padding: 16px 20px;
}

.toggle-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 14px;
}

.switch {
  position: relative;
  display: inline-block;
  width: 46px;
  height: 24px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.2);
  transition: 0.3s;
  border-radius: 24px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: #22c55e;
}

input:checked + .slider:before {
  transform: translateX(22px);
}

.ai-settings {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.setting-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.setting-group label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  min-width: 40px;
}

.option-buttons {
  display: flex;
  gap: 6px;
}

.option-buttons button {
  padding: 6px 14px;
  font-size: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.option-buttons button:hover {
  background: rgba(255, 255, 255, 0.1);
}

.option-buttons button.active {
  background: #f5d300;
  color: #1a1a1a;
  border-color: #f5d300;
  font-weight: bold;
}

.start-btn {
  display: block;
  width: 100%;
  max-width: 400px;
  margin: 32px auto 0;
  padding: 16px 32px;
  font-size: 18px;
  font-weight: bold;
  color: #1a1a1a;
  background: linear-gradient(135deg, #f5d300, #ff9500);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(245, 211, 0, 0.4);
}

.start-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 25px rgba(245, 211, 0, 0.5);
}

.start-btn:active {
  transform: translateY(0);
}

.game-screen {
  max-width: 1200px;
  margin: 0 auto;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  margin-bottom: 16px;
}

.back-btn {
  padding: 8px 16px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.2);
}

.mode-indicator {
  font-size: 16px;
  font-weight: bold;
  padding: 8px 20px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 20px;
}

.restart-btn {
  padding: 8px 16px;
  font-size: 14px;
  background: rgba(34, 197, 94, 0.2);
  border: 1px solid rgba(34, 197, 94, 0.4);
  color: #22c55e;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.restart-btn:hover {
  background: rgba(34, 197, 94, 0.3);
}

.players-bar {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 16px;
}

.game-controls {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 16px;
}

.control-btn {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: bold;
  background: rgba(0, 206, 209, 0.2);
  border: 1px solid rgba(0, 206, 209, 0.4);
  color: #00ced1;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.control-btn:hover {
  background: rgba(0, 206, 209, 0.3);
  transform: translateY(-1px);
}

.tournament-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.tournament-title {
  font-size: 24px;
  font-weight: bold;
  color: #f5d300;
}

.tournament-info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.info-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 16px;
  text-align: center;
}

.info-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 6px;
}

.info-value {
  font-size: 18px;
  font-weight: bold;
}

.info-value.prize {
  color: #f5d300;
}

.progress-section {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 16px 20px;
  margin-bottom: 16px;
}

.progress-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 8px;
}

.progress-bar {
  height: 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 6px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #f5d300, #ff9500);
  border-radius: 6px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  text-align: right;
  color: rgba(255, 255, 255, 0.6);
}

.level-progress {
  text-align: center;
  margin-bottom: 24px;
}

.level-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 10px;
}

.round-dots {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.round-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  transition: all 0.3s;
}

.round-dot.completed {
  background: #22c55e;
  box-shadow: 0 0 10px rgba(34, 197, 94, 0.5);
}

.round-dot.current {
  background: #f5d300;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.15); opacity: 0.7; }
}

.opponent-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.opponent-avatar {
  font-size: 48px;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 50%;
}

.opponent-details {
  flex: 1;
}

.opponent-name {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 4px;
}

.opponent-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 8px;
}

.opponent-stats {
  display: flex;
  gap: 8px;
}

.stat-badge {
  padding: 3px 10px;
  font-size: 11px;
  font-weight: bold;
  border-radius: 4px;
}

.stat-badge.easy { background: rgba(34, 197, 94, 0.2); color: #22c55e; }
.stat-badge.medium { background: rgba(234, 179, 8, 0.2); color: #eab308; }
.stat-badge.hard { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
.style-badge { background: rgba(0, 206, 209, 0.2); color: #00ced1; }

.prize-display {
  text-align: center;
  padding: 16px;
  background: rgba(245, 211, 0, 0.08);
  border-radius: 10px;
  margin-bottom: 8px;
}

.prize-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 4px;
}

.prize-value {
  font-size: 24px;
  font-weight: bold;
  color: #f5d300;
}

.tournament-history {
  margin-top: 24px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
  font-size: 13px;
}

.history-item.win {
  border-left: 3px solid #22c55e;
}

.history-item.loss {
  border-left: 3px solid #ef4444;
}

.history-result {
  font-weight: bold;
  min-width: 30px;
}

.history-item.win .history-result { color: #22c55e; }
.history-item.loss .history-result { color: #ef4444; }

.history-level {
  color: rgba(255, 255, 255, 0.7);
}

.history-opponent {
  color: rgba(255, 255, 255, 0.5);
}

.history-prize {
  margin-left: auto;
  color: #f5d300;
  font-weight: bold;
}
</style>
