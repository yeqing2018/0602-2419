<template>
  <div class="pool-table-container">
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
  </div>
</template>

<script setup>import { ref, onMounted, onUnmounted, watch } from 'vue';
import { TABLE_WIDTH, TABLE_HEIGHT, BALL_RADIUS, CUSHION_WIDTH, POCKET_RADIUS, POCKETS, BALL_COLORS } from '../game/physics.js';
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
 }
});
const emit = defineEmits(['shoot', 'placeCueBall']);
const canvasRef = ref(null);
const tableWidth = TABLE_WIDTH;
const tableHeight = TABLE_HEIGHT;
const isDragging = ref(false);
const dragStart = ref({ x: 0, y: 0 });
const dragEnd = ref({ x: 0, y: 0 });
const mousePos = ref({ x: 0, y: 0 });
let ctx = null;
let animationId = null;
const getCanvasCoords = (e) => {
 const canvas = canvasRef.value;
 const rect = canvas.getBoundingClientRect();
 const scaleX = canvas.width / rect.width;
 const scaleY = canvas.height / rect.height;
 return {
 x: (e.clientX - rect.left) * scaleX,
 y: (e.clientY - rect.top) * scaleY
 };
};
const getCueBall = () => {
 return props.balls.find(b => b.id === 0 && !b.pocketed);
};
const onMouseDown = (e) => {
 const coords = getCanvasCoords(e);
 if (props.isFreeBall) {
 emit('placeCueBall', coords.x, coords.y);
 return;
 }
 if (!props.isAiming)
 return;
 const cueBall = getCueBall();
 if (!cueBall)
 return;
 const dx = coords.x - cueBall.x;
 const dy = coords.y - cueBall.y;
 const dist = Math.sqrt(dx * dx + dy * dy);
 if (dist < BALL_RADIUS * 3) {
 isDragging.value = true;
 dragStart.value = { x: cueBall.x, y: cueBall.y };
 dragEnd.value = coords;
 mousePos.value = coords;
 }
};
const onMouseMove = (e) => {
 const coords = getCanvasCoords(e);
 mousePos.value = coords;
 if (isDragging.value) {
 dragEnd.value = coords;
 }
};
const onMouseUp = () => {
 if (isDragging.value) {
 const cueBall = getCueBall();
 if (cueBall) {
 const dx = dragStart.value.x - dragEnd.value.x;
 const dy = dragStart.value.y - dragEnd.value.y;
 const angle = Math.atan2(dy, dx);
 const power = Math.min(Math.sqrt(dx * dx + dy * dy) / 10, 25);
 if (power > 1) {
 emit('shoot', angle, power);
 }
 }
 }
 isDragging.value = false;
};
const drawTable = () => {
 ctx.fillStyle = '#1a472a';
 ctx.fillRect(0, 0, tableWidth, tableHeight);
 ctx.fillStyle = '#0d2818';
 ctx.fillRect(CUSHION_WIDTH, CUSHION_WIDTH, tableWidth - CUSHION_WIDTH * 2, tableHeight - CUSHION_WIDTH * 2);
 const gradient = ctx.createRadialGradient(tableWidth / 2, tableHeight / 2, 50, tableWidth / 2, tableHeight / 2, tableWidth / 2);
 gradient.addColorStop(0, 'rgba(45, 106, 79, 0.3)');
 gradient.addColorStop(1, 'rgba(13, 40, 24, 0)');
 ctx.fillStyle = gradient;
 ctx.fillRect(CUSHION_WIDTH, CUSHION_WIDTH, tableWidth - CUSHION_WIDTH * 2, tableHeight - CUSHION_WIDTH * 2);
 ctx.strokeStyle = '#2d6a4f';
 ctx.lineWidth = 2;
 for (let i = 0; i < 6; i++) {
 ctx.beginPath();
 ctx.moveTo(CUSHION_WIDTH, CUSHION_WIDTH + i * 80);
 ctx.lineTo(tableWidth - CUSHION_WIDTH, CUSHION_WIDTH + i * 80);
 ctx.stroke();
 }
 ctx.fillStyle = '#5c3d2e';
 ctx.fillRect(0, 0, tableWidth, CUSHION_WIDTH);
 ctx.fillRect(0, tableHeight - CUSHION_WIDTH, tableWidth, CUSHION_WIDTH);
 ctx.fillRect(0, 0, CUSHION_WIDTH, tableHeight);
 ctx.fillRect(tableWidth - CUSHION_WIDTH, 0, CUSHION_WIDTH, tableHeight);
 ctx.strokeStyle = '#8b6914';
 ctx.lineWidth = 3;
 ctx.strokeRect(CUSHION_WIDTH / 2, CUSHION_WIDTH / 2, tableWidth - CUSHION_WIDTH, tableHeight - CUSHION_WIDTH);
};
const drawPockets = () => {
 for (const pocket of POCKETS) {
 const gradient = ctx.createRadialGradient(pocket.x, pocket.y, 0, pocket.x, pocket.y, POCKET_RADIUS);
 gradient.addColorStop(0, '#000000');
 gradient.addColorStop(0.7, '#1a1a1a');
 gradient.addColorStop(1, '#333333');
 ctx.beginPath();
 ctx.arc(pocket.x, pocket.y, POCKET_RADIUS, 0, Math.PI * 2);
 ctx.fillStyle = gradient;
 ctx.fill();
 ctx.beginPath();
 ctx.arc(pocket.x, pocket.y, POCKET_RADIUS + 3, 0, Math.PI * 2);
 ctx.strokeStyle = '#8b6914';
 ctx.lineWidth = 3;
 ctx.stroke();
 }
};
const drawBall = (ball) => {
 if (ball.pocketed)
 return;
 const x = ball.x;
 const y = ball.y;
 const r = ball.radius;
 ctx.save();
 ctx.beginPath();
 ctx.arc(x + 3, y + 3, r, 0, Math.PI * 2);
 ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
 ctx.fill();
 const gradient = ctx.createRadialGradient(x - r / 3, y - r / 3, r / 10, x, y, r);
 const color = BALL_COLORS[ball.id] || '#ffffff';
 gradient.addColorStop(0, '#ffffff');
 gradient.addColorStop(0.3, color);
 gradient.addColorStop(1, shadeColor(color, -30));
 ctx.beginPath();
 ctx.arc(x, y, r, 0, Math.PI * 2);
 ctx.fillStyle = gradient;
 ctx.fill();
 if (ball.id > 0) {
 if (ball.id === 9) {
 ctx.beginPath();
 ctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
 ctx.fillStyle = '#ffffff';
 ctx.fill();
 ctx.strokeStyle = '#f5d300';
 ctx.lineWidth = 3;
 ctx.stroke();
 }
 else if (ball.id <= 8) {
 ctx.beginPath();
 ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
 ctx.fillStyle = '#ffffff';
 ctx.fill();
 }
 ctx.fillStyle = '#000000';
 ctx.font = `bold ${r}px Arial`;
 ctx.textAlign = 'center';
 ctx.textBaseline = 'middle';
 ctx.fillText(ball.id.toString(), x, y + 1);
 }
 if (props.lowestBallId === ball.id && props.isAiming) {
 ctx.beginPath();
 ctx.arc(x, y, r + 4, 0, Math.PI * 2);
 ctx.strokeStyle = '#ffd700';
 ctx.lineWidth = 3;
 ctx.setLineDash([5, 5]);
 ctx.stroke();
 ctx.setLineDash([]);
 }
 ctx.restore();
};
const drawAimLine = () => {
 const cueBall = getCueBall();
 if (!cueBall || !props.isAiming)
 return;
 let angle, power;
 if (isDragging.value) {
 const dx = dragStart.value.x - dragEnd.value.x;
 const dy = dragStart.value.y - dragEnd.value.y;
 angle = Math.atan2(dy, dx);
 power = Math.min(Math.sqrt(dx * dx + dy * dy) / 10, 25);
 }
 else {
 const dx = mousePos.value.x - cueBall.x;
 const dy = mousePos.value.y - cueBall.y;
 angle = Math.atan2(dy, dx);
 power = 5;
 }
 ctx.save();
 ctx.beginPath();
 ctx.moveTo(cueBall.x, cueBall.y);
 const lineLength = 200;
 const endX = cueBall.x + Math.cos(angle) * lineLength;
 const endY = cueBall.y + Math.sin(angle) * lineLength;
 ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
 ctx.lineWidth = 2;
 ctx.setLineDash([10, 5]);
 ctx.lineTo(endX, endY);
 ctx.stroke();
 ctx.setLineDash([]);
 if (isDragging.value) {
 const powerPercent = power / 25;
 const gradient = ctx.createLinearGradient(cueBall.x, cueBall.y, cueBall.x + Math.cos(angle) * 100, cueBall.y + Math.sin(angle) * 100);
 gradient.addColorStop(0, 'rgba(0, 255, 0, 0.8)');
 gradient.addColorStop(0.5, 'rgba(255, 255, 0, 0.8)');
 gradient.addColorStop(1, 'rgba(255, 0, 0, 0.8)');
 ctx.strokeStyle = gradient;
 ctx.lineWidth = 6 * powerPercent + 2;
 ctx.beginPath();
 ctx.moveTo(cueBall.x + Math.cos(angle) * (BALL_RADIUS + 10), cueBall.y + Math.sin(angle) * (BALL_RADIUS + 10));
 ctx.lineTo(cueBall.x + Math.cos(angle) * (BALL_RADIUS + 10 + power * 4), cueBall.y + Math.sin(angle) * (BALL_RADIUS + 10 + power * 4));
 ctx.stroke();
 }
 ctx.restore();
};
const drawCueStick = () => {
 const cueBall = getCueBall();
 if (!cueBall || !props.isAiming || props.isFreeBall)
 return;
 let angle;
 if (isDragging.value) {
 const dx = dragStart.value.x - dragEnd.value.x;
 const dy = dragStart.value.y - dragEnd.value.y;
 angle = Math.atan2(dy, dx);
 }
 else {
 const dx = mousePos.value.x - cueBall.x;
 const dy = mousePos.value.y - cueBall.y;
 angle = Math.atan2(dy, dx);
 }
 const pullBack = isDragging.value
 ? Math.min(Math.sqrt(Math.pow(dragStart.value.x - dragEnd.value.x, 2) +
 Math.pow(dragStart.value.y - dragEnd.value.y, 2)) / 2, 100)
 : 0;
 const stickLength = 150;
 const startDistance = BALL_RADIUS + 5 + pullBack;
 const startX = cueBall.x + Math.cos(angle) * startDistance;
 const startY = cueBall.y + Math.sin(angle) * startDistance;
 const endX = cueBall.x + Math.cos(angle) * (startDistance + stickLength);
 const endY = cueBall.y + Math.sin(angle) * (startDistance + stickLength);
 ctx.save();
 ctx.beginPath();
 ctx.moveTo(startX, startY);
 ctx.lineTo(endX, endY);
 ctx.strokeStyle = '#8b4513';
 ctx.lineWidth = 8;
 ctx.lineCap = 'round';
 ctx.stroke();
 ctx.beginPath();
 ctx.moveTo(startX, startY);
 ctx.lineTo(startX + Math.cos(angle) * 30, startY + Math.sin(angle) * 30);
 ctx.strokeStyle = '#f5deb3';
 ctx.lineWidth = 6;
 ctx.stroke();
 ctx.beginPath();
 ctx.moveTo(endX - Math.cos(angle) * 20, endY - Math.sin(angle) * 20);
 ctx.lineTo(endX, endY);
 ctx.strokeStyle = '#2d1810';
 ctx.lineWidth = 12;
 ctx.stroke();
 ctx.restore();
};
const drawFreeBallIndicator = () => {
 if (!props.isFreeBall || !props.isAiming)
 return;
 ctx.save();
 ctx.fillStyle = 'rgba(255, 215, 0, 0.9)';
 ctx.font = 'bold 20px Microsoft YaHei';
 ctx.textAlign = 'center';
 ctx.fillText('🎱 自由球 - 点击放置白球', tableWidth / 2, tableHeight / 2);
 ctx.restore();
};
const shadeColor = (color, percent) => {
 const num = parseInt(color.replace('#', ''), 16);
 const amt = Math.round(2.55 * percent);
 const R = (num >> 16) + amt;
 const G = (num >> 8 & 0x00FF) + amt;
 const B = (num & 0x0000FF) + amt;
 return '#' + (0x1000000 +
 (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
 (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
 (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
};
const render = () => {
 if (!ctx)
 return;
 ctx.clearRect(0, 0, tableWidth, tableHeight);
 drawTable();
 drawPockets();
 for (const ball of props.balls) {
 drawBall(ball);
 }
 if (props.isAiming) {
 drawAimLine();
 drawCueStick();
 }
 drawFreeBallIndicator();
};
const renderLoop = () => {
 render();
 animationId = requestAnimationFrame(renderLoop);
};
onMounted(() => {
 const canvas = canvasRef.value;
 if (canvas) {
 ctx = canvas.getContext('2d');
 renderLoop();
 }
});
onUnmounted(() => {
 if (animationId) {
 cancelAnimationFrame(animationId);
 }
});
watch(() => props.balls, () => {
 render();
}, { deep: true });
</script>

<style scoped>
.pool-table-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

canvas {
  border-radius: 10px;
  box-shadow: 
    0 0 30px rgba(0, 0, 0, 0.5),
    0 10px 40px rgba(0, 0, 0, 0.3),
    inset 0 0 20px rgba(139, 105, 20, 0.3);
  cursor: crosshair;
  transition: transform 0.1s ease;
  max-width: 100%;
  height: auto;
}

canvas:hover {
  transform: scale(1.01);
}
</style>
