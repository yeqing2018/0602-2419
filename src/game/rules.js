import { getLowestNumberedBallOnTable } from './physics.js'

export const GameState = {
  IDLE: 'idle',
  AIMING: 'aiming',
  SHOOTING: 'shooting',
  CHECKING: 'checking',
  GAME_OVER: 'game_over'
}

export const FoulType = {
  NONE: 'none',
  CUE_BALL_POCKETED: 'cue_ball_pocketed',
  NO_BALL_HIT: 'no_ball_hit',
  WRONG_FIRST_BALL: 'wrong_first_ball',
  NO_BALL_POCKETED_OR_CUSHION: 'no_ball_pocketed_or_cushion'
}

export class RuleEngine {
  constructor() {
    this.currentPlayer = 1
    this.players = [
      { id: 1, name: '玩家1', score: 0, pocketedBalls: [] },
      { id: 2, name: '玩家2', score: 0, pocketedBalls: [] }
    ]
    this.gameState = GameState.IDLE
    this.foulType = FoulType.NONE
    this.foulMessage = ''
    this.isFreeBall = false
    this.winner = null
    this.pocketedThisTurn = []
    this.firstBallHit = null
    this.cueBallHitSomething = false
    this.anyBallPocketedThisTurn = false
    this.anyBallHitCushionAfterFirstHit = false
    this.lowestBall = null
    this.message = ''
  }

  reset() {
    this.currentPlayer = 1
    this.players.forEach(p => {
      p.score = 0
      p.pocketedBalls = []
    })
    this.gameState = GameState.IDLE
    this.foulType = FoulType.NONE
    this.foulMessage = ''
    this.isFreeBall = false
    this.winner = null
    this.message = ''
    this.resetTurnTracking()
  }

  resetTurnTracking() {
    this.pocketedThisTurn = []
    this.firstBallHit = null
    this.cueBallHitSomething = false
    this.anyBallPocketedThisTurn = false
    this.anyBallHitCushionAfterFirstHit = false
    this.foulType = FoulType.NONE
    this.foulMessage = ''
  }

  startAiming(balls) {
    this.resetTurnTracking()
    this.lowestBall = getLowestNumberedBallOnTable(balls)
    this.gameState = GameState.AIMING
    if (this.lowestBall) {
      this.message = `请击打 ${this.lowestBall.id} 号球`
    }
  }

  startShooting() {
    this.gameState = GameState.SHOOTING
    this.isFreeBall = false
    this.message = ''
  }

  recordCueBallCollision(hitBallId) {
    if (!this.cueBallHitSomething) {
      this.firstBallHit = hitBallId
      this.cueBallHitSomething = true
    }
  }

  recordPocketedBall(ballId) {
    this.pocketedThisTurn.push(ballId)
    this.anyBallPocketedThisTurn = true
  }

  recordCushionHit() {
    if (this.cueBallHitSomething) {
      this.anyBallHitCushionAfterFirstHit = true
    }
  }

  checkFoul() {
    const cueBallPocketed = this.pocketedThisTurn.includes(0)

    if (cueBallPocketed) {
      this.foulType = FoulType.CUE_BALL_POCKETED
      this.foulMessage = '白球入袋！'
      return true
    }

    if (!this.cueBallHitSomething) {
      this.foulType = FoulType.NO_BALL_HIT
      this.foulMessage = '未击中任何球！'
      return true
    }

    if (this.lowestBall && this.firstBallHit !== this.lowestBall.id) {
      this.foulType = FoulType.WRONG_FIRST_BALL
      this.foulMessage = `首击必须是 ${this.lowestBall.id} 号球！`
      return true
    }

    if (!this.anyBallPocketedThisTurn && !this.anyBallHitCushionAfterFirstHit) {
      this.foulType = FoulType.NO_BALL_POCKETED_OR_CUSHION
      this.foulMessage = '击球后必须有球入袋或碰库！'
      return true
    }

    return false
  }

  checkWinCondition() {
    const nineBallPocketed = this.pocketedThisTurn.includes(9)
    if (nineBallPocketed && this.foulType === FoulType.NONE) {
      return true
    }
    return false
  }

  resolveTurn(balls) {
    this.gameState = GameState.CHECKING

    const isFoul = this.checkFoul()
    const isWin = this.checkWinCondition()

    if (isWin) {
      this.winner = this.currentPlayer
      this.gameState = GameState.GAME_OVER
      this.players.find(p => p.id === this.currentPlayer).score++
      this.message = `🎉 ${this.players.find(p => p.id === this.currentPlayer).name} 获胜！`
      return { isFoul: false, isWin: true }
    }

    const player = this.players.find(p => p.id === this.currentPlayer)
    const validPocketedBalls = this.pocketedThisTurn.filter(id => id !== 0)
    player.pocketedBalls.push(...validPocketedBalls)

    if (isFoul) {
      this.isFreeBall = true
      this.message = `犯规：${this.foulMessage} 对方获得自由球`
      this.switchPlayer()
      return { isFoul: true, isWin: false }
    }

    if (this.anyBallPocketedThisTurn) {
      this.message = '好球！继续击球'
      this.startAiming(balls)
      return { isFoul: false, isWin: false, continueTurn: true }
    }

    this.message = '换对手击球'
    this.switchPlayer()
    this.startAiming(balls)
    return { isFoul: false, isWin: false, continueTurn: false }
  }

  switchPlayer() {
    this.currentPlayer = this.currentPlayer === 1 ? 2 : 1
  }

  getCurrentPlayer() {
    return this.players.find(p => p.id === this.currentPlayer)
  }

  canShoot() {
    return this.gameState === GameState.AIMING
  }

  isGameOver() {
    return this.gameState === GameState.GAME_OVER
  }
}
