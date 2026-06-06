import { predictShotPath, getLowestNumberedBallOnTable, POCKETS, TABLE_WIDTH, TABLE_HEIGHT, CUSHION_WIDTH, BALL_RADIUS, POCKET_RADIUS } from './physics.js'

export const Difficulty = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard'
}

export const AIStyle = {
  AGGRESSIVE: 'aggressive',
  DEFENSIVE: 'defensive',
  BALANCED: 'balanced'
}

export class AIOpponent {
  constructor(difficulty = Difficulty.MEDIUM, style = AIStyle.BALANCED) {
    this.difficulty = difficulty
    this.style = style
    this.thinkTime = 500
    this.setupDifficulty()
  }

  setupDifficulty() {
    switch (this.difficulty) {
      case Difficulty.EASY:
        this.accuracy = 0.5
        this.powerControl = 0.6
        this.safetyChance = 0.1
        this.maxError = 30
        this.thinkTime = 300
        break
      case Difficulty.MEDIUM:
        this.accuracy = 0.75
        this.powerControl = 0.8
        this.safetyChance = 0.2
        this.maxError = 15
        this.thinkTime = 600
        break
      case Difficulty.HARD:
        this.accuracy = 0.95
        this.powerControl = 0.95
        this.safetyChance = 0.35
        this.maxError = 3
        this.thinkTime = 1000
        break
      default:
        this.accuracy = 0.7
        this.powerControl = 0.7
        this.safetyChance = 0.15
        this.maxError = 20
    }
  }

  addNoise(value, maxError) {
    const errorRange = maxError * (1 - this.accuracy)
    return value + (Math.random() - 0.5) * errorRange * 2
  }

  calculateShot(balls, gameMode = 'nine-ball') {
    return new Promise((resolve) => {
      setTimeout(() => {
        const shot = this.evaluateBestShot(balls, gameMode)
        resolve(shot)
      }, this.thinkTime)
    })
  }

  evaluateBestShot(balls, gameMode) {
    const cueBall = balls.find(b => b.id === 0 && !b.pocketed)
    if (!cueBall) return null

    let targetBall = null

    if (gameMode === 'nine-ball' || gameMode === 'ten-ball') {
      targetBall = getLowestNumberedBallOnTable(balls)
    } else if (gameMode === 'straight-pool') {
      targetBall = this.findEasiestBall(balls, cueBall)
    } else {
      targetBall = getLowestNumberedBallOnTable(balls)
    }

    if (!targetBall) return null

    const shouldPlaySafe = Math.random() < this.safetyChance && this.difficulty !== Difficulty.EASY

    if (shouldPlaySafe) {
      return this.calculateSafetyShot(cueBall, targetBall, balls)
    }

    const pocketOptions = this.evaluatePocketOptions(cueBall, targetBall, balls)
    if (pocketOptions.length > 0) {
      const bestOption = pocketOptions.sort((a, b) => b.score - a.score)[0]
      return this.applyDifficultyOffset(bestOption)
    }

    return this.calculateBankShot(cueBall, targetBall, balls)
  }

  findEasiestBall(balls, cueBall) {
    const activeBalls = balls.filter(b => b.id !== 0 && !b.pocketed)
    if (activeBalls.length === 0) return null

    let bestBall = null
    let bestScore = -Infinity

    for (const ball of activeBalls) {
      const distance = Math.sqrt(Math.pow(ball.x - cueBall.x, 2) + Math.pow(ball.y - cueBall.y, 2))
      for (const pocket of POCKETS) {
        const pocketDist = Math.sqrt(Math.pow(ball.x - pocket.x, 2) + Math.pow(ball.y - pocket.y, 2))
        const angle = this.calculateAngle(cueBall, ball, pocket)
        const score = 1000 - distance - pocketDist * 0.5 - Math.abs(angle) * 10
        if (score > bestScore) {
          bestScore = score
          bestBall = ball
        }
      }
    }

    return bestBall
  }

  evaluatePocketOptions(cueBall, targetBall, balls) {
    const options = []

    for (let i = 0; i < POCKETS.length; i++) {
      const pocket = POCKETS[i]
      const angle = this.calculatePocketAngle(cueBall, targetBall, pocket)
      if (angle === null) continue

      const pathClear = this.isPathClear(cueBall, targetBall, balls)
      if (!pathClear) continue

      const { path, predicted } = predictShotPath(cueBall, angle, 10, balls)
      let willHitTarget = false
      for (const p of predicted) {
        if (p.ballId === targetBall.id) {
          willHitTarget = true
          break
        }
      }

      if (willHitTarget || this.accuracy > 0.8) {
        const distance = Math.sqrt(Math.pow(targetBall.x - cueBall.x, 2) + Math.pow(targetBall.y - cueBall.y, 2))
        const pocketDist = Math.sqrt(Math.pow(targetBall.x - pocket.x, 2) + Math.pow(targetBall.y - pocket.y, 2))
        const angleDiff = Math.abs(this.calculateAngle(cueBall, targetBall, pocket))

        let score = 1000
        score -= distance * 0.5
        score -= pocketDist * 0.3
        score -= angleDiff * 15
        score += this.style === AIStyle.AGGRESSIVE ? 50 : 0

        const power = Math.min(20, 8 + distance * 0.08 + pocketDist * 0.03)

        options.push({
          angle,
          power,
          targetId: targetBall.id,
          pocketIndex: i,
          score,
          spinX: 0,
          spinY: 0
        })
      }
    }

    return options
  }

  calculatePocketAngle(cueBall, targetBall, pocket) {
    const dx = pocket.x - targetBall.x
    const dy = pocket.y - targetBall.y
    const pocketAngle = Math.atan2(dy, dx)

    const offsetX = -Math.cos(pocketAngle) * BALL_RADIUS * 2
    const offsetY = -Math.sin(pocketAngle) * BALL_RADIUS * 2
    const aimX = targetBall.x + offsetX
    const aimY = targetBall.y + offsetY

    const adx = aimX - cueBall.x
    const ady = aimY - cueBall.y

    if (Math.abs(adx) < 0.001 && Math.abs(ady) < 0.001) return null
    return Math.atan2(ady, adx)
  }

  calculateAngle(cueBall, targetBall, pocket) {
    const v1x = targetBall.x - cueBall.x
    const v1y = targetBall.y - cueBall.y
    const v2x = pocket.x - targetBall.x
    const v2y = pocket.y - targetBall.y

    const dot = v1x * v2x + v1y * v2y
    const mag1 = Math.sqrt(v1x * v1x + v1y * v1y)
    const mag2 = Math.sqrt(v2x * v2x + v2y * v2y)

    if (mag1 === 0 || mag2 === 0) return Math.PI

    const cosAngle = dot / (mag1 * mag2)
    return Math.acos(Math.max(-1, Math.min(1, cosAngle)))
  }

  isPathClear(cueBall, targetBall, balls) {
    const margin = BALL_RADIUS + 2
    for (const ball of balls) {
      if (ball.id === 0 || ball.id === targetBall.id || ball.pocketed) continue

      const dist = this.pointToLineDistance(
        ball.x, ball.y,
        cueBall.x, cueBall.y,
        targetBall.x, targetBall.y
      )

      if (dist < margin) return false
    }
    return true
  }

  pointToLineDistance(px, py, x1, y1, x2, y2) {
    const A = px - x1
    const B = py - y1
    const C = x2 - x1
    const D = y2 - y1

    const dot = A * C + B * D
    const lenSq = C * C + D * D
    let param = -1

    if (lenSq !== 0) param = dot / lenSq

    let xx, yy

    if (param < 0) {
      xx = x1
      yy = y1
    } else if (param > 1) {
      xx = x2
      yy = y2
    } else {
      xx = x1 + param * C
      yy = y1 + param * D
    }

    const dx = px - xx
    const dy = py - yy
    return Math.sqrt(dx * dx + dy * dy)
  }

  calculateSafetyShot(cueBall, targetBall, balls) {
    const bestPocket = this.findFarthestPocket(targetBall)
    const angleToPocket = Math.atan2(bestPocket.y - targetBall.y, bestPocket.x - targetBall.x)

    const perpAngle = angleToPocket + Math.PI / 2
    const distance = Math.sqrt(Math.pow(targetBall.x - cueBall.x, 2) + Math.pow(targetBall.y - cueBall.y, 2))

    const aimX = targetBall.x + Math.cos(perpAngle) * BALL_RADIUS
    const aimY = targetBall.y + Math.sin(perpAngle) * BALL_RADIUS
    const angle = Math.atan2(aimY - cueBall.y, aimX - cueBall.x)

    return {
      angle: this.addNoise(angle, this.maxError),
      power: 5 + Math.random() * 5,
      targetId: targetBall.id,
      isSafety: true,
      spinX: 0,
      spinY: 0
    }
  }

  calculateBankShot(cueBall, targetBall, balls) {
    const centerX = (cueBall.x + targetBall.x) / 2
    const leftAngle = Math.atan2(targetBall.y - cueBall.y, (CUSHION_WIDTH - cueBall.x) + (targetBall.x - CUSHION_WIDTH))
    const rightAngle = Math.atan2(targetBall.y - cueBall.y, (TABLE_WIDTH - CUSHION_WIDTH - cueBall.x) + (targetBall.x - (TABLE_WIDTH - CUSHION_WIDTH)))

    const distance = Math.sqrt(Math.pow(targetBall.x - cueBall.x, 2) + Math.pow(targetBall.y - cueBall.y, 2))
    const angle = distance > 0 ? Math.atan2(targetBall.y - cueBall.y, targetBall.x - cueBall.x) : 0

    return {
      angle: this.addNoise(angle, this.maxError * 2),
      power: 12 + Math.random() * 8,
      targetId: targetBall.id,
      isBank: true,
      spinX: 0,
      spinY: 0
    }
  }

  findFarthestPocket(targetBall) {
    let farthest = POCKETS[0]
    let maxDist = 0

    for (const pocket of POCKETS) {
      const dist = Math.sqrt(Math.pow(targetBall.x - pocket.x, 2) + Math.pow(targetBall.y - pocket.y, 2))
      if (dist > maxDist) {
        maxDist = dist
        farthest = pocket
      }
    }

    return farthest
  }

  applyDifficultyOffset(shot) {
    return {
      ...shot,
      angle: this.addNoise(shot.angle, this.maxError),
      power: shot.power * (this.powerControl + Math.random() * (1 - this.powerControl)),
      spinX: (Math.random() - 0.5) * (1 - this.accuracy),
      spinY: (Math.random() - 0.5) * (1 - this.accuracy)
    }
  }
}
