<template>
  <transition name="fade">
    <div v-if="message" class="game-message" :class="type">
      <span class="message-text">{{ message }}</span>
    </div>
  </transition>
</template>

<script setup>
defineProps({
  message: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'info'
  }
})
</script>

<style scoped>
.game-message {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 32px;
  border-radius: 30px;
  font-size: 16px;
  font-weight: bold;
  z-index: 1000;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.game-message.info {
  background: rgba(59, 130, 246, 0.9);
  color: white;
}

.game-message.success {
  background: rgba(34, 197, 94, 0.9);
  color: white;
}

.game-message.warning {
  background: rgba(245, 158, 11, 0.9);
  color: white;
}

.game-message.error {
  background: rgba(239, 68, 68, 0.9);
  color: white;
}

.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}
</style>
