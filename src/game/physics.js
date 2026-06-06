export const TABLE_WIDTH = 900
export const TABLE_HEIGHT = 500
export const BALL_RADIUS = 15
export const CUSHION_WIDTH = 30
export const POCKET_RADIUS = 28
export const FRICTION = 0.985
export const SPIN_FRICTION = 0.97
export const MIN_SPEED = 0.1
export const MAX_POWER = 25
export const MAX_SPIN = 1.0
export const BALL_MASS = 1
export const RESTITUTION = 0.92
export const CUSHION_RESTITUTION = 0.8

export const POCKETS = [
  { x: CUSHION_WIDTH, y: CUSHION_WIDTH },
  { x: TABLE_WIDTH / 2, y: CUSHION_WIDTH - 5 },
  { x: TABLE_WIDTH - CUSHION_WIDTH, y: CUSHION_WIDTH },
  { x: CUSHION_WIDTH, y: TABLE_HEIGHT - CUSHION_WIDTH },
  { x: TABLE_WIDTH / 2, y: TABLE_HEIGHT - CUSHION_WIDTH + 5 },
  { x: TABLE_WIDTH - CUSHION_WIDTH, y: TABLE_HEIGHT - CUSHION_WIDTH }
]

export const BALL_COLORS = {
  0: '#ffffff',
  1: '#f5d300',
  2: '#003399',
  3: '#cc0000',
  4: '#660099',
  5: '#ff6600',
  6: '#006600',
  7: '#8b0000',
  8: '#000000',
  9: '#f5d300',
  10: '#0000aa',
  11: '#ff4400',
  12: '#880088',
  13: '#006666',
  14: '#884400',
  15: '#444444'
}

export class Ball {
  constructor(id, x, y) {
    this.id = id
    this.x = x
    this.y = y
    this.vx = 0
    this.vy = 0
    this.spinX = 0
    this.spinY = 0
    this.radius = BALL_RADIUS
    this.pocketed = false
    this.firstHit = false
    this.rotation = 0
  }

  update() {
    if (this.pocketed) return

    this.x += this.vx
    this.y += this.vy

    const speed = this.speed
    if (speed > 0) {
      this.rotation += speed * 0.05
      const spinEffectX = this.spinX * speed * 0.02
      const spinEffectY = this.spinY * speed * 0.02
      this.vx += spinEffectX
      this.vy += spinEffectY
    }

    this.vx *= FRICTION
    this.vy *= FRICTION
    this.spinX *= SPIN_FRICTION
    this.spinY *= SPIN_FRICTION

    if (Math.abs(this.vx) < MIN_SPEED) this.vx = 0
    if (Math.abs(this.vy) < MIN_SPEED) this.vy = 0
    if (Math.abs(this.spinX) < 0.01) this.spinX = 0
    if (Math.abs(this.spinY) < 0.01) this.spinY = 0
  }

  get speed() {
    return Math.sqrt(this.vx * this.vx + this.vy * this.vy)
  }

  isMoving() {
    return this.speed > 0
  }

  applySpin(offsetX, offsetY, power) {
    this.spinX = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, offsetX * power * 0.08))
    this.spinY = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, offsetY * power * 0.08))
  }

  checkCushionCollision() {
    if (this.pocketed) return false

    let collided = false
    const left = CUSHION_WIDTH + this.radius
    const right = TABLE_WIDTH - CUSHION_WIDTH - this.radius
    const top = CUSHION_WIDTH + this.radius
    const bottom = TABLE_HEIGHT - CUSHION_WIDTH - this.radius

    if (this.x < left) {
      this.x = left
      this.vx = -this.vx * CUSHION_RESTITUTION
      this.vy += this.spinY * 2
      collided = true
    } else if (this.x > right) {
      this.x = right
      this.vx = -this.vx * CUSHION_RESTITUTION
      this.vy -= this.spinY * 2
      collided = true
    }

    if (this.y < top) {
      this.y = top
      this.vy = -this.vy * CUSHION_RESTITUTION
      this.vx += this.spinX * 2
      collided = true
    } else if (this.y > bottom) {
      this.y = bottom
      this.vy = -this.vy * CUSHION_RESTITUTION
      this.vx -= this.spinX * 2
      collided = true
    }

    return collided
  }

  checkPocketCollision() {
    if (this.pocketed) return false

    for (const pocket of POCKETS) {
      const dx = this.x - pocket.x
      const dy = this.y - pocket.y
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist < POCKET_RADIUS - 5) {
        this.pocketed = true
        this.vx = 0
        this.vy = 0
        this.spinX = 0
        this.spinY = 0
        return true
      }
    }
    return false
  }

  checkBallCollision(other) {
    if (this.pocketed || other.pocketed) return false

    const dx = other.x - this.x
    const dy = other.y - this.y
    const dist = Math.sqrt(dx * dx + dy * dy)
    const minDist = this.radius + other.radius

    if (dist < minDist && dist > 0) {
      const nx = dx / dist
      const ny = dy / dist
      const tx = -ny
      const ty = nx

      const dvx = this.vx - other.vx
      const dvy = this.vy - other.vy
      const dvn = dvx * nx + dvy * ny
      const dvt = dvx * tx + dvy * ty

      if (dvn > 0) {
        const overlap = minDist - dist
        this.x -= nx * overlap / 2
        this.y -= ny * overlap / 2
        other.x += nx * overlap / 2
        other.y += ny * overlap / 2

        const impulseN = dvn * RESTITUTION
        const impulseT = dvt * 0.1

        this.vx -= impulseN * nx + impulseT * tx
        this.vy -= impulseN * ny + impulseT * ty
        other.vx += impulseN * nx + impulseT * tx
        other.vy += impulseN * ny + impulseT * ty

        const spinTransfer = 0.15
        other.spinX += this.spinX * spinTransfer
        other.spinY += this.spinY * spinTransfer
        this.spinX *= (1 - spinTransfer)
        this.spinY *= (1 - spinTransfer)

        return true
      }
    }
    return false
  }
}

export function checkAllBallsStopped(balls) {
  return balls.every(ball => !ball.isMoving())
}

export function getLowestNumberedBallOnTable(balls) {
  const activeBalls = balls.filter(b => !b.pocketed && b.id !== 0)
  if (activeBalls.length === 0) return null
  return activeBalls.reduce((min, b) => b.id < min.id ? b : min)
}

export function predictShotPath(cueBall, angle, power, balls, maxSteps = 200) {
  const path = [{ x: cueBall.x, y: cueBall.y }]
  const tempBalls = balls.map(b => ({
    id: b.id,
    x: b.x,
    y: b.y,
    vx: b.id === 0 ? Math.cos(angle) * power : 0,
    vy: b.id === 0 ? Math.sin(angle) * power : 0,
    pocketed: b.pocketed,
    radius: b.radius
  }))

  const predicted = []
  let currentBall = tempBalls.find(b => b.id === 0)

  for (let step = 0; step < maxSteps; step++) {
    if (!currentBall || currentBall.pocketed) break

    currentBall.x += currentBall.vx
    currentBall.y += currentBall.vy
    currentBall.vx *= FRICTION
    currentBall.vy *= FRICTION

    if (Math.abs(currentBall.vx) < MIN_SPEED && Math.abs(currentBall.vy) < MIN_SPEED) break

    const left = CUSHION_WIDTH + BALL_RADIUS
    const right = TABLE_WIDTH - CUSHION_WIDTH - BALL_RADIUS
    const top = CUSHION_WIDTH + BALL_RADIUS
    const bottom = TABLE_HEIGHT - CUSHION_WIDTH - BALL_RADIUS

    let hitWall = false
    if (currentBall.x < left) {
      currentBall.x = left
      currentBall.vx = -currentBall.vx * CUSHION_RESTITUTION
      hitWall = true
    } else if (currentBall.x > right) {
      currentBall.x = right
      currentBall.vx = -currentBall.vx * CUSHION_RESTITUTION
      hitWall = true
    }

    if (currentBall.y < top) {
      currentBall.y = top
      currentBall.vy = -currentBall.vy * CUSHION_RESTITUTION
      hitWall = true
    } else if (currentBall.y > bottom) {
      currentBall.y = bottom
      currentBall.vy = -currentBall.vy * CUSHION_RESTITUTION
      hitWall = true
    }

    for (const pocket of POCKETS) {
      const dx = currentBall.x - pocket.x
      const dy = currentBall.y - pocket.y
      if (Math.sqrt(dx * dx + dy * dy) < POCKET_RADIUS - 5) {
        currentBall.pocketed = true
        break
      }
    }

    if (!currentBall.pocketed) {
      for (const other of tempBalls) {
        if (other.id === 0 || other.pocketed) continue
        const dx = other.x - currentBall.x
        const dy = other.y - currentBall.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < BALL_RADIUS * 2 && dist > 0) {
          predicted.push({ ballId: other.id, x: other.x, y: other.y })
          const nx = dx / dist
          const ny = dy / dist
          const impactSpeed = Math.sqrt(currentBall.vx ** 2 + currentBall.vy ** 2)
          currentBall.vx *= 0.3
          currentBall.vy *= 0.3
          other.vx = nx * impactSpeed * 0.8
          other.vy = ny * impactSpeed * 0.8
        }
      }
    }

    if (step % 3 === 0 && !currentBall.pocketed) {
      path.push({ x: currentBall.x, y: currentBall.y, hitWall })
    }
  }

  return { path, predicted }
}

export function createRack(mode = 'nine-ball') {
  const balls = []
  const startX = TABLE_WIDTH * 0.7
  const startY = TABLE_HEIGHT / 2
  const spacing = BALL_RADIUS * 2 + 1

  let rackOrder = []

  if (mode === 'nine-ball') {
    rackOrder = [
      [1],
      [2, 3],
      [4, 9, 5],
      [6, 7],
      [8]
    ]
  } else if (mode === 'ten-ball') {
    rackOrder = [
      [1],
      [2, 3],
      [4, 5, 6],
      [7, 10, 8],
      [9]
    ]
  } else if (mode === 'straight-pool') {
    rackOrder = [
      [1, 2],
      [3, 4, 5],
      [6, 7, 8, 9],
      [10, 11, 12],
      [13, 14, 15]
    ]
  } else {
    rackOrder = [
      [1],
      [2, 3],
      [4, 9, 5],
      [6, 7],
      [8]
    ]
  }

  let rowIndex = 0
  for (const row of rackOrder) {
    const rowY = startY - (row.length - 1) * spacing / 2
    for (let i = 0; i < row.length; i++) {
      const id = row[i]
      const x = startX + rowIndex * spacing * Math.sqrt(3) / 2
      const y = rowY + i * spacing
      balls.push(new Ball(id, x, y))
    }
    rowIndex++
  }

  balls.push(new Ball(0, TABLE_WIDTH * 0.25, TABLE_HEIGHT / 2))

  return balls
}

export function createTrainingSetup(type) {
  const balls = []
  const centerX = TABLE_WIDTH / 2
  const centerY = TABLE_HEIGHT / 2

  balls.push(new Ball(0, TABLE_WIDTH * 0.25, centerY))

  switch (type) {
    case 'straight':
      balls.push(new Ball(1, centerX, centerY))
      balls.push(new Ball(2, centerX + 100, centerY))
      balls.push(new Ball(3, centerX + 200, centerY))
      break
    case 'angle':
      balls.push(new Ball(1, centerX, centerY - 100))
      balls.push(new Ball(2, centerX + 80, centerY))
      balls.push(new Ball(3, centerX, centerY + 100))
      break
    case 'bank':
      balls.push(new Ball(1, TABLE_WIDTH - 150, centerY))
      balls.push(new Ball(2, TABLE_WIDTH * 0.6, centerY - 80))
      break
    case 'combination':
      balls.push(new Ball(1, centerX + 50, centerY))
      balls.push(new Ball(2, centerX + 120, centerY))
      balls.push(new Ball(3, centerX + 190, centerY))
      break
    default:
      balls.push(new Ball(1, centerX, centerY))
  }

  return balls
}

export function isValidCueBallPosition(x, y, balls) {
  if (x < CUSHION_WIDTH + BALL_RADIUS || x > TABLE_WIDTH - CUSHION_WIDTH - BALL_RADIUS) return false
  if (y < CUSHION_WIDTH + BALL_RADIUS || y > TABLE_HEIGHT - CUSHION_WIDTH - BALL_RADIUS) return false

  for (const ball of balls) {
    if (ball.id === 0 || ball.pocketed) continue
    const dx = x - ball.x
    const dy = y - ball.y
    const dist = Math.sqrt(dx * dx + dy * dy)
    if (dist < BALL_RADIUS * 2) return false
  }
  return true
}
