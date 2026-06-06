import {
  createRack,
  createTrainingSetup,
  checkAllBallsStopped,
  isValidCueBallPosition,
  TABLE_WIDTH,
  TABLE_HEIGHT,
  MAX_POWER,
  predictShotPath
} from './physics.js'
import { RuleEngine, GameState, GameMode } from './rules.js'
import { AIOpponent, Difficulty, AIStyle } from './AI.js'

export class GameEngine {
  constructor(mode = GameMode.NINE_BALL) {
    this.balls = []
    this.rules = new RuleEngine(mode)
    this.animationId = null
    this.onUpdate = null
    this.onGameStateChange = null
    this.gameMode = mode
    this.isAIGame = false
    this.ai = null
    this.aiPlayerId = 2
    this.trainingType = 'straight'
    this.aimPrediction = { path: [], predicted: [] }
    this.init()
  }

  init() {
    if (this.gameMode === GameMode.TRAINING) {
      this.balls = createTrainingSetup(this.trainingType)
    } else {
      this.balls = createRack(this.gameMode)
    }
    this.rules.reset()
    this.rules.setMode(this.gameMode)
  }

  setGameMode(mode, trainingType = 'straight') {
    this.gameMode = mode
    this.trainingType = trainingType
    this.stopAnimation()
    if (mode === GameMode.TRAINING) {
      this.balls = createTrainingSetup(trainingType)
    } else {
      this.balls = createRack(mode)
    }
    this.rules.reset()
    this.rules.setMode(mode)
    this.notifyUpdate()
  }

  setAIOpponent(enabled, difficulty = Difficulty.MEDIUM, style = AIStyle.BALANCED) {
    this.isAIGame = enabled
    if (enabled) {
      this.ai = new AIOpponent(difficulty, style)
      this.rules.players[1].name = `AI (${difficulty})`
    } else {
      this.ai = null
      this.rules.players[1].name = '玩家2'
    }
  }

  startGame() {
    this.stopAnimation()
    if (this.gameMode === GameMode.TRAINING) {
      this.balls = createTrainingSetup(this.trainingType)
    } else {
      this.balls = createRack(this.gameMode)
    }
    this.rules.reset()
    this.rules.setMode(this.gameMode)
    this.rules.startAiming(this.balls)
    this.notifyUpdate()
    this.checkAITurn()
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
        tableHeight: TABLE_HEIGHT,
        gameMode: this.gameMode,
        isAIGame: this.isAIGame,
        aimPrediction: this.aimPrediction
      })
    }
  }

  updateAimPrediction(angle, power) {
    const cueBall = this.balls.find(b => b.id === 0 && !b.pocketed)
    if (cueBall && this.rules.gameState === GameState.AIMING) {
      this.aimPrediction = predictShotPath(cueBall, angle, power, this.balls)
    } else {
      this.aimPrediction = { path: [], predicted: [] }
    }
  }

  shoot(angle, power, spinX = 0, spinY = 0) {
    if (!this.rules.canShoot()) return false

    const cueBall = this.balls.find(b => b.id === 0)
    if (!cueBall || cueBall.pocketed) return false

    const actualPower = Math.min(power, MAX_POWER)
    cueBall.vx = Math.cos(angle) * actualPower
    cueBall.vy = Math.sin(angle) * actualPower
    cueBall.applySpin(spinX, spinY, actualPower)

    this.rules.startShooting()
    this.aimPrediction = { path: [], predicted: [] }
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
      cueBall.spinX = 0
      cueBall.spinY = 0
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

    if (!this.rules.isGameOver()) {
      this.checkAITurn()
    }
  }

  async checkAITurn() {
    if (!this.isAIGame || !this.ai) return
    if (this.rules.currentPlayer !== this.aiPlayerId) return
    if (this.rules.gameState !== GameState.AIMING) return
    if (this.rules.isFreeBall) {
      this.placeCueBall(TABLE_WIDTH * 0.25, TABLE_HEIGHT / 2)
    }

    const shot = await this.ai.calculateShot(this.balls, this.gameMode)
    if (shot) {
      setTimeout(() => {
        this.shoot(shot.angle, shot.power, shot.spinX || 0, shot.spinY || 0)
      }, 500)
    }
  }

  placeCueBall(x, y) {
    if (!this.rules.isFreeBall) return false

    const cueBall = this.balls.find(b => b.id === 0)
    if (!cueBall) return false

    if (isValidCueBallPosition(x, y, this.balls)) {
      cueBall.x = x
      cueBall.y = y
      this.rules.isFreeBall = false
      if (this.rules.lowestBall) {
        this.rules.message = `请击打 ${this.rules.lowestBall.id} 号球`
      }
      this.notifyUpdate()
      this.checkAITurn()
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

export { GameMode, Difficulty, AIStyle }
