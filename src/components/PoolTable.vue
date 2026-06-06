<template>
  <div class="pool-table-container">
    <div class="spin-control" v-if="isAiming && !isFreeBall && showSpinControl">
      <div class="spin-title">旋转控制</div>
      <div class="spin-ball" ref="spinBallRef" @mousedown="onSpinMouseDown">
        <div class="cue-ball-spin">
          <div
            class="spin-dot"
            :style="{
              left: 50 + spinOffsetX * 40 + '%',
              top: 50 + spinOffsetY * 40 + '%'
            }"
          ></div>
        </div>
      </div>
      <div class="spin-labels">
        <span>左塞</span>
        <span>上塞</span>
        <span>右塞</span>
        <span>下塞</span>
      </div>
    </div>
    <canvas
      ref="canvasRef"
      :width="tableWidth"
      :height="tableHeight"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
      @mouseup="onMouseUp"
      @mouseleave="onMouseUp"
      @contextmenu.prevent
    ></canvas>
    <div class="power-indicator" v-if="isDragging">
      <div class="power-bar">
        <div
          class="power-fill"
          :style="{ width: powerPercent + '%', background: powerGradient }"
        ></div>
      </div>
      <div class="power-text">力度: {{ Math.round(powerPercent) }}%</div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, watch, computed } from 'vue'
import {
  TABLE_WIDTH,
  TABLE_HEIGHT,
  BALL_RADIUS,
  CUSHION_WIDTH,
  POCKET_RADIUS,
  POCKETS,
  BALL_COLORS,
  predictShotPath,
  FRICTION,
  CUSHION_RESTITUTION,
  MIN_SPEED
} from '../game/physics.js'

const props = defineProps({
  balls: {
    type: Array,
    required: true
  },
  isAiming: {
    type: Boolean,
    default: false
  },
  isFreeBall: {
    type: Boolean,
    default: false
  },
  lowestBallId: {
    type: Number,
    default: null
  },
  showPrediction: {
    type: Boolean,
    default: true
  },
  showSpinControl: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['shoot', 'placeCueBall'])

const canvasRef = ref(null)
const spinBallRef = ref(null)
const tableWidth = TABLE_WIDTH
const tableHeight = TABLE_HEIGHT
const isDragging = ref(false)
const isDraggingSpin = ref(false)
const dragStart = reactive({ x: 0, y: 0 })
const dragEnd = reactive({ x: 0, y: 0 })
const mousePos = reactive({ x: 0, y: 0 })
const spinOffsetX = ref(0)
const spinOffsetY = ref(0)
const aimPrediction = reactive({ path: [], predicted: [] })

let ctx = null
let animationId = null

const powerPercent = computed(() => {
  const dx = dragStart.x - dragEnd.x
  const dy = dragStart.y - dragEnd.y
  const dist = Math.sqrt(dx * dx + dy * dy)
  return Math.min(100, dist / 2.5)
})

const powerGradient = computed(() => {
  const p = powerPercent.value
  if (p < 33) return 'linear-gradient(90deg, #22c55e, #84cc16)'
  if (p < 66) return 'linear-gradient(90deg, #84cc16, #eab308)'
  return 'linear-gradient(90deg, #eab308, #ef4444)'
})

const getCanvasCoords = (e) => {
  const canvas = canvasRef.value
  const rect = canvas.getBoundingClientRect()
  const scaleX = canvas.width / rect.width
  const scaleY = canvas.height / rect.height
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY
  }
}

const getCueBall = () => {
  return props.balls.find(b => b.id === 0 && !b.pocketed)
}

const onSpinMouseDown = (e) => {
  if (!props.isAiming || props.isFreeBall) return
  isDraggingSpin.value = true
  updateSpinOffset(e)
  window.addEventListener('mousemove', onSpinMouseMove)
  window.addEventListener('mouseup', onSpinMouseUp)
}

const onSpinMouseMove = (e) => {
  if (!isDraggingSpin.value) return
  updateSpinOffset(e)
}

const onSpinMouseUp = () => {
  isDraggingSpin.value = false
  window.removeEventListener('mousemove', onSpinMouseMove)
  window.removeEventListener('mouseup', onSpinMouseUp)
}

const updateSpinOffset = (e) => {
  const el = spinBallRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2
  let dx = (e.clientX - centerX) / (rect.width / 2)
  let dy = (e.clientY - centerY) / (rect.height / 2)
  dx = Math.max(-1, Math.min(1, dx))
  dy = Math.max(-1, Math.min(1, dy))
  spinOffsetX.value = dx
  spinOffsetY.value = dy
}

const updatePrediction = () => {
  const cueBall = getCueBall()
  if (!cueBall || !props.isAiming || props.isFreeBall) {
    aimPrediction.path = []
    aimPrediction.predicted = []
    return
  }

  let angle, power
  if (isDragging.value) {
    const dx = dragStart.x - dragEnd.x
    const dy = dragStart.y - dragEnd.y
    angle = Math.atan2(dy, dx)
    power = Math.min(Math.sqrt(dx * dx + dy * dy) / 10, 25)
  } else {
    const dx = mousePos.x - cueBall.x
    const dy = mousePos.y - cueBall.y
    angle = Math.atan2(dy, dx)
    power = 10
  }

  if (power > 1) {
    const result = predictShotPath(cueBall, angle, power, props.balls)
    aimPrediction.path = result.path
    aimPrediction.predicted = result.predicted
  }
}

const onMouseDown = (e) => {
  const coords = getCanvasCoords(e)
  if (props.isFreeBall) {
    emit('placeCueBall', coords.x, coords.y)
    return
  }
  if (!props.isAiming) return

  const cueBall = getCueBall()
  if (!cueBall) return

  const dx = coords.x - cueBall.x
  const dy = coords.y - cueBall.y
  const dist = Math.sqrt(dx * dx + dy * dy)
  if (dist < BALL_RADIUS * 5) {
    isDragging.value = true
    dragStart.x = cueBall.x
    dragStart.y = cueBall.y
    dragEnd.x = coords.x
    dragEnd.y = coords.y
    mousePos.x = coords.x
    mousePos.y = coords.y
  }
}

const onMouseMove = (e) => {
  const coords = getCanvasCoords(e)
  mousePos.x = coords.x
  mousePos.y = coords.y
  if (isDragging.value) {
    dragEnd.x = coords.x
    dragEnd.y = coords.y
  }
  if (props.isAiming && !props.isFreeBall) {
    updatePrediction()
  }
}

const onMouseUp = () => {
  if (isDragging.value) {
    const cueBall = getCueBall()
    if (cueBall) {
      const dx = dragStart.x - dragEnd.x
      const dy = dragStart.y - dragEnd.y
      const angle = Math.atan2(dy, dx)
      const power = Math.min(Math.sqrt(dx * dx + dy * dy) / 10, 25)
      if (power > 1) {
        emit('shoot', { angle, power, spinX: spinOffsetX.value, spinY: spinOffsetY.value })
      }
    }
  }
  isDragging.value = false
}

const drawTable = () => {
  ctx.fillStyle = '#1a472a'
  ctx.fillRect(0, 0, tableWidth, tableHeight)
  ctx.fillStyle = '#0d2818'
  ctx.fillRect(CUSHION_WIDTH, CUSHION_WIDTH, tableWidth - CUSHION_WIDTH * 2, tableHeight - CUSHION_WIDTH * 2)

  const gradient = ctx.createRadialGradient(tableWidth / 2, tableHeight / 2, 50, tableWidth / 2, tableHeight / 2, tableWidth / 2)
  gradient.addColorStop(0, 'rgba(45, 106, 79, 0.3)')
  gradient.addColorStop(1, 'rgba(13, 40, 24, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(CUSHION_WIDTH, CUSHION_WIDTH, tableWidth - CUSHION_WIDTH * 2, tableHeight - CUSHION_WIDTH * 2)

  ctx.strokeStyle = 'rgba(45, 106, 79, 0.4)'
  ctx.lineWidth = 1
  for (let i = 0; i < 8; i++) {
    ctx.beginPath()
    ctx.moveTo(CUSHION_WIDTH, CUSHION_WIDTH + i * 55)
    ctx.lineTo(tableWidth - CUSHION_WIDTH, CUSHION_WIDTH + i * 55)
    ctx.stroke()
  }

  ctx.fillStyle = '#5c3d2e'
  ctx.fillRect(0, 0, tableWidth, CUSHION_WIDTH)
  ctx.fillRect(0, tableHeight - CUSHION_WIDTH, tableWidth, CUSHION_WIDTH)
  ctx.fillRect(0, 0, CUSHION_WIDTH, tableHeight)
  ctx.fillRect(tableWidth - CUSHION_WIDTH, 0, CUSHION_WIDTH, tableHeight)

  ctx.strokeStyle = '#8b6914'
  ctx.lineWidth = 3
  ctx.strokeRect(CUSHION_WIDTH / 2, CUSHION_WIDTH / 2, tableWidth - CUSHION_WIDTH, tableHeight - CUSHION_WIDTH)
}

const drawPockets = () => {
  for (const pocket of POCKETS) {
    const gradient = ctx.createRadialGradient(pocket.x, pocket.y, 0, pocket.x, pocket.y, POCKET_RADIUS)
    gradient.addColorStop(0, '#000000')
    gradient.addColorStop(0.7, '#1a1a1a')
    gradient.addColorStop(1, '#333333')
    ctx.beginPath()
    ctx.arc(pocket.x, pocket.y, POCKET_RADIUS, 0, Math.PI * 2)
    ctx.fillStyle = gradient
    ctx.fill()
    ctx.beginPath()
    ctx.arc(pocket.x, pocket.y, POCKET_RADIUS + 3, 0, Math.PI * 2)
    ctx.strokeStyle = '#8b6914'
    ctx.lineWidth = 3
    ctx.stroke()
  }
}

const drawBall = (ball) => {
  if (ball.pocketed) return

  const x = ball.x
  const y = ball.y
  const r = ball.radius

  ctx.save()

  ctx.beginPath()
  ctx.arc(x + 3, y + 3, r, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.fill()

  const gradient = ctx.createRadialGradient(x - r / 3, y - r / 3, r / 10, x, y, r)
  const color = BALL_COLORS[ball.id] || '#ffffff'
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(0.3, color)
  gradient.addColorStop(1, shadeColor(color, -30))
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = gradient
  ctx.fill()

  if (ball.id > 0) {
    if (ball.id === 9) {
      ctx.beginPath()
      ctx.arc(x, y, r * 0.7, 0, Math.PI * 2)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
      ctx.strokeStyle = '#f5d300'
      ctx.lineWidth = 3
      ctx.stroke()
    } else if (ball.id <= 8 || ball.id >= 10) {
      ctx.beginPath()
      ctx.arc(x, y, r * 0.55, 0, Math.PI * 2)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
    }
    ctx.fillStyle = '#000000'
    ctx.font = `bold ${r}px Arial`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(ball.id.toString(), x, y + 1)
  }

  if (props.lowestBallId === ball.id && props.isAiming) {
    ctx.beginPath()
    ctx.arc(x, y, r + 5, 0, Math.PI * 2)
    ctx.strokeStyle = '#ffd700'
    ctx.lineWidth = 3
    ctx.setLineDash([6, 4])
    ctx.stroke()
    ctx.setLineDash([])

    ctx.beginPath()
    ctx.arc(x, y, r + 8, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.4)'
    ctx.lineWidth = 2
    ctx.stroke()
  }

  ctx.restore()
}

const drawPredictionPath = () => {
  if (!props.showPrediction || aimPrediction.path.length < 2) return

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(aimPrediction.path[0].x, aimPrediction.path[0].y)

  for (let i = 1; i < aimPrediction.path.length; i++) {
    const point = aimPrediction.path[i]
    ctx.lineTo(point.x, point.y)
  }

  ctx.strokeStyle = 'rgba(0, 200, 255, 0.5)'
  ctx.lineWidth = 2
  ctx.setLineDash([8, 6])
  ctx.stroke()
  ctx.setLineDash([])

  for (let i = 0; i < aimPrediction.path.length; i += 3) {
    const point = aimPrediction.path[i]
    ctx.beginPath()
    ctx.arc(point.x, point.y, 2, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(0, 200, 255, 0.8)'
    ctx.fill()
  }

  for (const pred of aimPrediction.predicted) {
    ctx.beginPath()
    ctx.arc(pred.x, pred.y, BALL_RADIUS + 3, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(0, 255, 100, 0.7)'
    ctx.lineWidth = 2
    ctx.setLineDash([4, 4])
    ctx.stroke()
    ctx.setLineDash([])

    ctx.beginPath()
    ctx.moveTo(pred.x, pred.y)
    const angle = Math.atan2(pred.y - aimPrediction.path[0].y, pred.x - aimPrediction.path[0].x)
    ctx.lineTo(pred.x + Math.cos(angle) * 60, pred.y + Math.sin(angle) * 60)
    ctx.strokeStyle = 'rgba(0, 255, 100, 0.5)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.stroke()
    ctx.setLineDash([])
  }

  ctx.restore()
}

const drawAimLine = () => {
  const cueBall = getCueBall()
  if (!cueBall || !props.isAiming) return

  let angle, power
  if (isDragging.value) {
    const dx = dragStart.x - dragEnd.x
    const dy = dragStart.y - dragEnd.y
    angle = Math.atan2(dy, dx)
    power = Math.min(Math.sqrt(dx * dx + dy * dy) / 10, 25)
  } else {
    const dx = mousePos.x - cueBall.x
    const dy = mousePos.y - cueBall.y
    angle = Math.atan2(dy, dx)
    power = 5
  }

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(cueBall.x, cueBall.y)
  const lineLength = 150
  const endX = cueBall.x + Math.cos(angle) * lineLength
  const endY = cueBall.y + Math.sin(angle) * lineLength
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'
  ctx.lineWidth = 1
  ctx.setLineDash([5, 5])
  ctx.lineTo(endX, endY)
  ctx.stroke()
  ctx.setLineDash([])

  if (isDragging.value) {
    const powerPercent = power / 25
    const gradient = ctx.createLinearGradient(
      cueBall.x + Math.cos(angle) * (BALL_RADIUS + 10),
      cueBall.y + Math.sin(angle) * (BALL_RADIUS + 10),
      cueBall.x + Math.cos(angle) * (BALL_RADIUS + 10 + power * 4),
      cueBall.y + Math.sin(angle) * (BALL_RADIUS + 10 + power * 4)
    )
    gradient.addColorStop(0, 'rgba(34, 197, 94, 0.9)')
    gradient.addColorStop(0.5, 'rgba(234, 179, 8, 0.9)')
    gradient.addColorStop(1, 'rgba(239, 68, 68, 0.9)')
    ctx.strokeStyle = gradient
    ctx.lineWidth = 4 + powerPercent * 6
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cueBall.x + Math.cos(angle) * (BALL_RADIUS + 10), cueBall.y + Math.sin(angle) * (BALL_RADIUS + 10))
    ctx.lineTo(cueBall.x + Math.cos(angle) * (BALL_RADIUS + 10 + power * 4), cueBall.y + Math.sin(angle) * (BALL_RADIUS + 10 + power * 4))
    ctx.stroke()
  }
  ctx.restore()
}

const drawCueStick = () => {
  const cueBall = getCueBall()
  if (!cueBall || !props.isAiming || props.isFreeBall) return

  let angle
  if (isDragging.value) {
    const dx = dragStart.x - dragEnd.x
    const dy = dragStart.y - dragEnd.y
    angle = Math.atan2(dy, dx)
  } else {
    const dx = mousePos.x - cueBall.x
    const dy = mousePos.y - cueBall.y
    angle = Math.atan2(dy, dx)
  }

  const pullBack = isDragging.value
    ? Math.min(Math.sqrt(Math.pow(dragStart.x - dragEnd.x, 2) + Math.pow(dragStart.y - dragEnd.y, 2)) / 2, 120)
    : 0

  const stickLength = 180
  const startDistance = BALL_RADIUS + 8 + pullBack
  const startX = cueBall.x + Math.cos(angle) * startDistance
  const startY = cueBall.y + Math.sin(angle) * startDistance
  const endX = cueBall.x + Math.cos(angle) * (startDistance + stickLength)
  const endY = cueBall.y + Math.sin(angle) * (startDistance + stickLength)

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(startX, startY)
  ctx.lineTo(endX, endY)
  const stickGradient = ctx.createLinearGradient(startX, startY, endX, endY)
  stickGradient.addColorStop(0, '#d4a574')
  stickGradient.addColorStop(0.3, '#8b4513')
  stickGradient.addColorStop(1, '#5c3d2e')
  ctx.strokeStyle = stickGradient
  ctx.lineWidth = 7
  ctx.lineCap = 'round'
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(startX, startY)
  ctx.lineTo(startX + Math.cos(angle) * 25, startY + Math.sin(angle) * 25)
  ctx.strokeStyle = '#f5deb3'
  ctx.lineWidth = 5
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(startX, startY)
  ctx.lineTo(startX + Math.cos(angle) * 3, startY + Math.sin(angle) * 3)
  ctx.strokeStyle = '#00ced1'
  ctx.lineWidth = 4
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(endX - Math.cos(angle) * 25, endY - Math.sin(angle) * 25)
  ctx.lineTo(endX, endY)
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = 12
  ctx.stroke()
  ctx.restore()
}

const drawFreeBallIndicator = () => {
  if (!props.isFreeBall || !props.isAiming) return
  ctx.save()
  ctx.fillStyle = 'rgba(255, 215, 0, 0.95)'
  ctx.font = 'bold 22px Microsoft YaHei'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)'
  ctx.shadowBlur = 10
  ctx.fillText('🎱 自由球 - 点击台面放置白球', tableWidth / 2, tableHeight / 2)
  ctx.restore()
}

const shadeColor = (color, percent) => {
  const num = parseInt(color.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const R = (num >> 16) + amt
  const G = (num >> 8 & 0x00FF) + amt
  const B = (num & 0x0000FF) + amt
  return '#' + (0x1000000 +
    (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
    (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
    (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1)
}

const render = () => {
  if (!ctx) return
  ctx.clearRect(0, 0, tableWidth, tableHeight)
  drawTable()
  drawPockets()
  drawPredictionPath()
  for (const ball of props.balls) {
    drawBall(ball)
  }
  if (props.isAiming) {
    drawAimLine()
    drawCueStick()
  }
  drawFreeBallIndicator()
}

const renderLoop = () => {
  render()
  animationId = requestAnimationFrame(renderLoop)
}

onMounted(() => {
  const canvas = canvasRef.value
  if (canvas) {
    ctx = canvas.getContext('2d')
    renderLoop()
  }
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('mousemove', onSpinMouseMove)
  window.removeEventListener('mouseup', onSpinMouseUp)
})

watch(() => props.balls, () => {
  render()
}, { deep: true })
</script>

<style scoped>
.pool-table-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 20px;
  gap: 15px;
}

canvas {
  border-radius: 10px;
  box-shadow:
    0 0 40px rgba(0, 0, 0, 0.6),
    0 15px 50px rgba(0, 0, 0, 0.4),
    inset 0 0 30px rgba(139, 105, 20, 0.4);
  cursor: crosshair;
  transition: transform 0.1s ease;
  max-width: 100%;
  height: auto;
}

canvas:hover {
  transform: scale(1.005);
}

.spin-control {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.spin-title {
  font-size: 13px;
  font-weight: bold;
  color: rgba(255, 255, 255, 0.8);
}

.spin-ball {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  cursor: crosshair;
  position: relative;
}

.cue-ball-spin {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #ffffff, #e0e0e0 50%, #b0b0b0);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.4), inset 0 -2px 5px rgba(0, 0, 0, 0.1);
  position: relative;
}

.spin-dot {
  position: absolute;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: radial-gradient(circle, #ff4444, #cc0000);
  transform: translate(-50%, -50%);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
  border: 2px solid white;
  transition: all 0.1s ease;
}

.spin-labels {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 2px 8px;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
}

.spin-labels span:nth-child(1) { grid-column: 1; grid-row: 2; }
.spin-labels span:nth-child(2) { grid-column: 2; grid-row: 1; }
.spin-labels span:nth-child(3) { grid-column: 3; grid-row: 2; }
.spin-labels span:nth-child(4) { grid-column: 2; grid-row: 3; }

.power-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  min-width: 200px;
}

.power-bar {
  width: 180px;
  height: 14px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 7px;
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.power-fill {
  height: 100%;
  border-radius: 5px;
  transition: width 0.05s linear;
}

.power-text {
  font-size: 13px;
  font-weight: bold;
  color: white;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
}
</style>
