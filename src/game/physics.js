export const TABLE_WIDTH = 900
export const TABLE_HEIGHT = 500
export const BALL_RADIUS = 15
export const CUSHION_WIDTH = 30
export const POCKET_RADIUS = 28
export const FRICTION = 0.985
export const MIN_SPEED = 0.1
export const MAX_POWER = 25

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
  9: '#f5d300'
}

export class Ball {
  constructor(id, x, y) {
    this.id = id
    this.x = x
    this.y = y
    this.vx = 0
    this.vy = 0
    this.radius = BALL_RADIUS
    this.pocketed = false
    this.firstHit = false
  }

  update() {
    if (this.pocketed) return

    this.x += this.vx
    this.y += this.vy

    this.vx *= FRICTION
    this.vy *= FRICTION

    if (Math.abs(this.vx) < MIN_SPEED) this.vx = 0
    if (Math.abs(this.vy) < MIN_SPEED) this.vy = 0
  }

  get speed() {
    return Math.sqrt(this.vx * this.vx + this.vy * this.vy)
  }

  isMoving() {
    return this.speed > 0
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
      this.vx = -this.vx * 0.8
      collided = true
    } else if (this.x > right) {
      this.x = right
      this.vx = -this.vx * 0.8
      collided = true
    }

    if (this.y < top) {
      this.y = top
      this.vy = -this.vy * 0.8
      collided = true
    } else if (this.y > bottom) {
      this.y = bottom
      this.vy = -this.vy * 0.8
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
      const dvx = this.vx - other.vx
      const dvy = this.vy - other.vy
      const dvn = dvx * nx + dvy * ny

      if (dvn > 0) {
        const overlap = minDist - dist
        this.x -= nx * overlap / 2
        this.y -= ny * overlap / 2
        other.x += nx * overlap / 2
        other.y += ny * overlap / 2

        this.vx -= dvn * nx
        this.vy -= dvn * ny
        other.vx += dvn * nx
        other.vy += dvn * ny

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

export function createRack() {
  const balls = []
  const startX = TABLE_WIDTH * 0.7
  const startY = TABLE_HEIGHT / 2
  const spacing = BALL_RADIUS * 2 + 1

  const rackOrder = [
    [1],
    [9, 2],
    [3, 8, 4],
    [7, 6, 5, 0]
  ]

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

  const cueBall = balls.find(b => b.id === 0)
  if (cueBall) {
    cueBall.x = TABLE_WIDTH * 0.25
    cueBall.y = TABLE_HEIGHT / 2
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
