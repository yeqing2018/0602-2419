<template>
  <transition name="modal">
    <div v-if="show" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-content">
        <div class="trophy">🏆</div>
        <h2 class="winner-title">游戏结束!</h2>
        <div class="winner-info">
          <div class="winner-avatar" :class="`player-${winnerId}`">
            {{ winnerId }}
          </div>
          <p class="winner-name">{{ winnerName }} 获胜!</p>
        </div>
        <div class="score-display">
          <div class="score-item">
            <span class="player-label">玩家1</span>
            <span class="score">{{ scores[0] }}</span>
          </div>
          <div class="score-divider">:</div>
          <div class="score-item">
            <span class="score">{{ scores[1] }}</span>
            <span class="player-label">玩家2</span>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-primary" @click="$emit('restart')">
            🔄 再来一局
          </button>
          <button class="btn btn-secondary" @click="$emit('close')">
            关闭
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
defineProps({
  show: {
    type: Boolean,
    default: false
  },
  winnerId: {
    type: Number,
    default: 1
  },
  winnerName: {
    type: String,
    default: '玩家'
  },
  scores: {
    type: Array,
    default: () => [0, 0]
  }
})

defineEmits(['restart', 'close'])
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  backdrop-filter: blur(5px);
}

.modal-content {
  background: linear-gradient(145deg, #1e1e3f 0%, #2d2d5a 100%);
  border-radius: 24px;
  padding: 40px;
  text-align: center;
  max-width: 400px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  border: 2px solid rgba(255, 215, 0, 0.3);
}

.trophy {
  font-size: 80px;
  margin-bottom: 20px;
  animation: bounce 1s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.winner-title {
  font-size: 28px;
  font-weight: bold;
  color: #ffd700;
  margin: 0 0 20px 0;
}

.winner-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-bottom: 30px;
}

.winner-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 32px;
  color: white;
}

.winner-avatar.player-1 {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.winner-avatar.player-2 {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.winner-name {
  font-size: 24px;
  font-weight: bold;
  color: #ffffff;
  margin: 0;
}

.score-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-bottom: 30px;
  padding: 20px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 16px;
}

.score-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.player-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
}

.score {
  font-size: 48px;
  font-weight: bold;
  color: #ffd700;
}

.score-divider {
  font-size: 36px;
  font-weight: bold;
  color: rgba(255, 255, 255, 0.3);
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.btn {
  padding: 14px 28px;
  border-radius: 30px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  border: none;
  transition: all 0.3s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.2);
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
