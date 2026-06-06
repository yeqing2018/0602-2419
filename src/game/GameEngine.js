import {
  createRack,
  checkAllBallsStopped,
  isValidCueBallPosition,
  TABLE_WIDTH,
  TABLE_HEIGHT,
  MAX_POWER
} from './physics.js'
import { RuleEngine, GameState } from './rules.js'

export class GameEngine {
  constructor() {
    this.balls = []
    this.rules = new RuleEngine()
    this.animationId = null
    this.onUpdate = null
    this.onGameStateChange = null
    this.init()
  }

  init() {
    this.balls = createRack()
    this.rules.reset()
  }

  startGame() {
    this.balls = createRack()
    this.rules.reset()
    this.rules.startAiming(this.balls)
    this.notifyUpdate()
  }

  resetGame() {
    this.stopAnimation()
    this.startGame()
  }

  setOnUpdate(callback) {
    this.onUpdate = callback
  }

  setOnGameStateChange(callback) {
    this.onGameStateChange = callback
  }

  notifyUpdate() {
    if (this.onUpdate) {
      this.onUpdate({
        balls: this.balls,
        rules: this.rules,
        tableWidth: TABLE_WIDTH,
        tableHeight: TABLE_HEIGHT
      })
    }
  }

  shoot(angle, power) {
    if (!this.rules.canShoot()) return false

    const cueBall = this.balls.find(b => b.id === 0)
    if (!cueBall || cueBall.pocketed) return false

    const actualPower = Math.min(power, MAX_POWER)
    cueBall.vx = Math.cos(angle) * actualPower
    cueBall.vy = Math.sin(angle) * actualPower

    this.rules.startShooting()
    this.startAnimation()
    this.notifyUpdate()
    return true
  }

  startAnimation() {
    this.stopAnimation()
    this.animate()
  }

  stopAnimation() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }
  }

  animate() {
    this.update()
    this.notifyUpdate()

    if (!checkAllBallsStopped(this.balls)) {
      this.animationId = requestAnimationFrame(() => this.animate())
    } else {
      this.onAllBallsStopped()
    }
  }

  update() {
    for (const ball of this.balls) {
      ball.update()
    }

    const cueBall = this.balls.find(b => b.id === 0)

    for (let i = 0; i < this.balls.length; i++) {
      const ball = this.balls[i]
      if (ball.checkCushionCollision()) {
        this.rules.recordCushionHit()
      }
    }

    for (let i = 0; i < this.balls.length; i++) {
      const ball = this.balls[i]
      if (ball.checkPocketCollision()) {
        this.rules.recordPocketedBall(ball.id)
      }
    }

    for (let i = 0; i < this.balls.length; i++) {
      for (let j = i + 1; j < this.balls.length; j++) {
        const ballA = this.balls[i]
        const ballB = this.balls[j]

        let cueBallWasMoving = false
        let cueBallId = -1
        let otherBallId = -1

        if (cueBall && !cueBall.pocketed) {
          cueBallWasMoving = cueBall.isMoving()
          if (ballA.id === 0) {
            cueBallId = 0
            otherBallId = ballB.id
          } else if (ballB.id === 0) {
            cueBallId = 0
            otherBallId = ballA.id
          }
        }

        const collided = ballA.checkBallCollision(ballB)

        if (collided && cueBallId === 0 && cueBallWasMoving) {
          this.rules.recordCueBallCollision(otherBallId)
        }
      }
    }
  }

  onAllBallsStopped() {
    const cueBall = this.balls.find(b => b.id === 0)
    if (cueBall && cueBall.pocketed) {
      cueBall.pocketed = false
      cueBall.x = TABLE_WIDTH * 0.25
      cueBall.y = TABLE_HEIGHT / 2
      cueBall.vx = 0
      cueBall.vy = 0
    }

    const result = this.rules.resolveTurn(this.balls)

    if (result.isFoul) {
      const nonPocketedBalls = this.balls.filter(b => !b.pocketed)
      this.rules.startAiming(nonPocketedBalls)
    }

    if (this.onGameStateChange) {
      this.onGameStateChange(result)
    }

    this.notifyUpdate()
  }

  placeCueBall(x, y) {
    if (!this.rules.isFreeBall) return false

    const cueBall = this.balls.find(b => b.id === 0)
    if (!cueBall) return false

    if (isValidCueBallPosition(x, y, this.balls)) {
      cueBall.x = x
      cueBall.y = y
      this.rules.isFreeBall = false
      this.rules.message = `请击打 ${this.rules.lowestBall ? this.rules.lowestBall.id : '-'} 号球`
      this.notifyUpdate()
      return true
    }
    return false
  }

  getBalls() {
    return this.balls
  }

  getRules() {
    return this.rules
  }

  getCurrentPlayer() {
    return this.rules.getCurrentPlayer()
  }

  isAiming() {
    return this.rules.gameState === GameState.AIMING
  }

  isFreeBall() {
    return this.rules.isFreeBall
  }

  isGameOver() {
    return this.rules.isGameOver()
  }
}
