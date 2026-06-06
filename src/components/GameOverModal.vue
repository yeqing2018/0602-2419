<template>
  <transition name="modal">
    <div class="modal-overlay">
      <div class="modal-content">
        <div class="trophy">{{ isAI ? '🤖' : '🏆' }}</div>
        <h2 class="winner-title">{{ isAI ? 'AI 获胜' : '恭喜获胜！' }}</h2>
        <div class="winner-info">
          <div class="winner-avatar" :class="{ 'ai-winner': isAI }">
            {{ isAI ? '🤖' : '👑' }}
          </div>
          <p class="winner-name">{{ winner }}</p>
        </div>
        <div class="score-display" v-if="scores && scores.length">
          <div
            v-for="(score, idx) in scores"
            :key="idx"
            class="score-item"
          >
            <span class="player-label">{{ score.name }}</span>
            <div class="score-stats">
              <span class="score">{{ score.pocketed }} 球</span>
              <span class="score-sep">·</span>
              <span class="score">{{ score.score }} 分</span>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-primary" @click="$emit('restart')">
            🔄 再来一局
          </button>
          <button class="btn btn-secondary" @click="$emit('menu')">
            🏠 返回菜单
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
defineProps({
  winner: {
    type: String,
    default: '玩家'
  },
  isAI: {
    type: Boolean,
    default: false
  },
  scores: {
    type: Array,
    default: () => []
  }
})

defineEmits(['restart', 'menu'])
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  backdrop-filter: blur(8px);
}

.modal-content {
  background: linear-gradient(145deg, #1e1e3f 0%, #2d2d5a 100%);
  border-radius: 24px;
  padding: 36px 40px;
  text-align: center;
  max-width: 420px;
  width: 90%;
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(255, 215, 0, 0.15);
  border: 2px solid rgba(255, 215, 0, 0.25);
  animation: modalIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes modalIn {
  from {
    transform: scale(0.8) translateY(20px);
    opacity: 0;
  }
  to {
    transform: scale(1) translateY(0);
    opacity: 1;
  }
}

.trophy {
  font-size: 72px;
  margin-bottom: 16px;
  animation: bounce 1.2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}

.winner-title {
  font-size: 26px;
  font-weight: bold;
  background: linear-gradient(135deg, #ffd700, #ff9500);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 20px 0;
}

.winner-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
}

.winner-avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 0 30px rgba(102, 126, 234, 0.4);
}

.winner-avatar.ai-winner {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  box-shadow: 0 0 30px rgba(240, 147, 251, 0.4);
}

.winner-name {
  font-size: 22px;
  font-weight: bold;
  color: #ffffff;
  margin: 0;
}

.score-display {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 28px;
  padding: 16px;
  background: rgba(0, 0, 0, 0.25);
  border-radius: 14px;
}

.score-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
}

.player-label {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.85);
}

.score-stats {
  display: flex;
  align-items: center;
  gap: 8px;
}

.score {
  font-size: 14px;
  font-weight: bold;
  color: #ffd700;
}

.score-sep {
  color: rgba(255, 255, 255, 0.3);
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.btn {
  padding: 12px 24px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  border: none;
  transition: all 0.25s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #ffd700 0%, #ff9500 100%);
  color: #1a1a1a;
  box-shadow: 0 4px 15px rgba(255, 215, 0, 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 215, 0, 0.45);
}

.btn-primary:active {
  transform: translateY(0);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.08);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-1px);
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.8);
  opacity: 0;
}
</style>
