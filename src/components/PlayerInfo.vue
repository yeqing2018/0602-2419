<template>
  <div class="player-info" :class="{ active: isActive }">
    <div class="player-header">
      <div class="player-avatar" :class="`player-${player.id}`">
        {{ player.id }}
      </div>
      <div class="player-details">
        <h3 class="player-name">{{ player.name }}</h3>
        <div class="player-score">胜场: {{ player.score }}</div>
      </div>
    </div>
    <div class="player-stats">
      <div class="pocketed-balls">
        <span class="label">已进球:</span>
        <div class="balls-list">
          <span
            v-for="ballId in player.pocketedBalls.slice(-8)"
            :key="ballId"
            class="ball-tag"
            :style="{ backgroundColor: getBallColor(ballId) }"
          >
            {{ ballId }}
          </span>
          <span v-if="player.pocketedBalls.length === 0" class="no-balls">-</span>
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
  player: {
    type: Object,
    required: true
  },
  isActive: {
    type: Boolean,
    default: false
  }
})

const getBallColor = (id) => {
  return BALL_COLORS[id] || '#cccccc'
}
</script>

<style scoped>
.player-info {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 16px 20px;
  min-width: 200px;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  backdrop-filter: blur(10px);
}

.player-info.active {
  border-color: #ffd700;
  background: rgba(255, 215, 0, 0.15);
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.3);
}

.player-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.player-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 20px;
  color: white;
}

.player-avatar.player-1 {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.player-avatar.player-2 {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.player-details .player-name {
  font-size: 18px;
  font-weight: bold;
  color: #ffffff;
  margin: 0;
}

.player-score {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.player-stats {
  margin-top: 8px;
}

.pocketed-balls .label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 6px;
  display: block;
}

.balls-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  min-height: 24px;
}

.ball-tag {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: bold;
  color: #000;
  border: 2px solid rgba(255, 255, 255, 0.5);
}

.no-balls {
  color: rgba(255, 255, 255, 0.4);
  font-size: 14px;
}

.active-indicator {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: bold;
  color: #ffd700;
}

.pulse {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ffd700;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.5;
    transform: scale(1.2);
  }
}
</style>
