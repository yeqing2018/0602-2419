<template>
  <div class="player-info" :class="{ active: isActive, 'is-ai': isAI }">
    <div class="player-header">
      <div class="player-avatar" :class="isActive ? 'active-avatar' : ''">
        {{ isAI ? '🤖' : '👤' }}
      </div>
      <div class="player-details">
        <h3 class="player-name">
          {{ name }}
          <span v-if="isAI" class="ai-badge">AI</span>
        </h3>
        <div class="player-meta">
          <span v-if="showScore" class="score-display">
            {{ score }}<span v-if="targetScore"> / {{ targetScore }}</span> 分
          </span>
          <span v-else class="win-display">
            {{ wins }} 胜
          </span>
        </div>
      </div>
    </div>
    <div class="player-stats" v-if="pocketedBalls && pocketedBalls.length > 0">
      <div class="pocketed-balls">
        <span class="label">已进球:</span>
        <div class="balls-list">
          <span
            v-for="ballId in pocketedBalls.slice(-10)"
            :key="ballId"
            class="ball-tag"
            :style="{ backgroundColor: getBallColor(ballId) }"
          >
            {{ ballId }}
          </span>
        </div>
      </div>
    </div>
    <div v-if="isActive" class="active-indicator">
      <span class="pulse"></span>
      当前回合
    </div>
  </div>
</template>

<script setup>
import { BALL_COLORS } from '../game/physics.js'

const props = defineProps({
  name: {
    type: String,
    default: '玩家'
  },
  isActive: {
    type: Boolean,
    default: false
  },
  isAI: {
    type: Boolean,
    default: false
  },
  pocketedBalls: {
    type: Array,
    default: () => []
  },
  wins: {
    type: Number,
    default: 0
  },
  score: {
    type: Number,
    default: 0
  },
  showScore: {
    type: Boolean,
    default: false
  },
  targetScore: {
    type: Number,
    default: null
  }
})

const getBallColor = (id) => {
  return BALL_COLORS[id] || '#cccccc'
}
</script>

<style scoped>
.player-info {
  background: rgba(255, 255, 255, 0.06);
  border-radius: 14px;
  padding: 14px 20px;
  min-width: 220px;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  backdrop-filter: blur(10px);
}

.player-info.active {
  border-color: #ffd700;
  background: rgba(255, 215, 0, 0.12);
  box-shadow: 0 0 25px rgba(255, 215, 0, 0.25);
  transform: translateY(-2px);
}

.player-info.is-ai {
  border-left: 3px solid #ff6b9d;
}

.player-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.player-avatar {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  transition: all 0.3s ease;
}

.player-avatar.active-avatar {
  box-shadow: 0 0 15px rgba(255, 215, 0, 0.6);
  transform: scale(1.05);
}

.player-info.is-ai .player-avatar {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.player-details {
  flex: 1;
}

.player-name {
  font-size: 16px;
  font-weight: bold;
  color: #ffffff;
  margin: 0 0 4px 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.ai-badge {
  font-size: 10px;
  font-weight: bold;
  padding: 2px 6px;
  background: linear-gradient(135deg, #ff6b9d, #c44569);
  border-radius: 4px;
  color: white;
}

.player-meta {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.65);
}

.score-display {
  font-weight: bold;
  color: #00ced1;
}

.win-display {
  color: rgba(255, 255, 255, 0.65);
}

.player-stats {
  margin-top: 8px;
}

.pocketed-balls .label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 6px;
  display: block;
}

.balls-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  min-height: 20px;
}

.ball-tag {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: bold;
  color: #000;
  border: 2px solid rgba(255, 255, 255, 0.6);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

.active-indicator {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: bold;
  color: #ffd700;
  letter-spacing: 1px;
}

.pulse {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ffd700;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(255, 215, 0, 0.7);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.3);
    box-shadow: 0 0 0 8px rgba(255, 215, 0, 0);
  }
}
</style>
