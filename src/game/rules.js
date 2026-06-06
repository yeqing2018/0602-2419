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
  NO_BALL_POCKETED_OR_CUSHION: 'no_ball_pocketed_or_cushion',
  THREE_FOULS: 'three_fouls'
}

export const GameMode = {
  NINE_BALL: 'nine-ball',
  TEN_BALL: 'ten-ball',
  STRAIGHT_POOL: 'straight-pool',
  TRAINING: 'training',
  TOURNAMENT: 'tournament'
}

export class RuleEngine {
  constructor(mode = GameMode.NINE_BALL) {
    this.mode = mode
    this.currentPlayer = 1
    this.players = [
      { id: 1, name: '玩家1', score: 0, pocketedBalls: [], consecutiveFouls: 0 },
      { id: 2, name: '玩家2', score: 0, pocketedBalls: [], consecutiveFouls: 0 }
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
    this.targetScore = mode === GameMode.STRAIGHT_POOL ? 100 : null
    this.breakShot = true
  }

  setMode(mode) {
    this.mode = mode
    this.targetScore = mode === GameMode.STRAIGHT_POOL ? 100 : null
  }

  reset() {
    this.currentPlayer = 1
    this.players.forEach(p => {
      p.score = 0
      p.pocketedBalls = []
      p.consecutiveFouls = 0
    })
    this.gameState = GameState.IDLE
    this.foulType = FoulType.NONE
    this.foulMessage = ''
    this.isFreeBall = false
    this.winner = null
    this.message = ''
    this.breakShot = true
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
    if (this.mode === GameMode.NINE_BALL || this.mode === GameMode.TEN_BALL || this.mode === GameMode.TOURNAMENT) {
      this.lowestBall = getLowestNumberedBallOnTable(balls)
    } else if (this.mode === GameMode.STRAIGHT_POOL) {
      this.lowestBall = null
    } else {
      this.lowestBall = getLowestNumberedBallOnTable(balls)
    }
    this.gameState = GameState.AIMING
    if (this.lowestBall) {
      this.message = `请击打 ${this.lowestBall.id} 号球`
    } else if (this.mode === GameMode.STRAIGHT_POOL) {
      this.message = '自由选择目标球'
    }
    if (this.breakShot) {
      this.message = '开球！'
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

    if (this.mode === GameMode.NINE_BALL || this.mode === GameMode.TEN_BALL || this.mode === GameMode.TOURNAMENT) {
      if (this.lowestBall && this.firstBallHit !== this.lowestBall.id) {
        this.foulType = FoulType.WRONG_FIRST_BALL
        this.foulMessage = `首击必须是 ${this.lowestBall.id} 号球！`
        return true
      }
    }

    if (this.breakShot) {
      if (!this.anyBallHitCushionAfterFirstHit && !this.anyBallPocketedThisTurn) {
        this.foulType = FoulType.NO_BALL_POCKETED_OR_CUSHION
        this.foulMessage = '开球必须有球入袋或4颗球碰库！'
        return true
      }
    } else {
      if (!this.anyBallPocketedThisTurn && !this.anyBallHitCushionAfterFirstHit) {
        this.foulType = FoulType.NO_BALL_POCKETED_OR_CUSHION
        this.foulMessage = '击球后必须有球入袋或碰库！'
        return true
      }
    }

    return false
  }

  checkWinCondition(balls) {
    const currentPlayer = this.players.find(p => p.id === this.currentPlayer)

    if (this.mode === GameMode.NINE_BALL || this.mode === GameMode.TOURNAMENT) {
      const nineBallPocketed = this.pocketedThisTurn.includes(9)
      if (nineBallPocketed && this.foulType === FoulType.NONE) {
        return true
      }
    }

    if (this.mode === GameMode.TEN_BALL) {
      const tenBallPocketed = this.pocketedThisTurn.includes(10)
      if (tenBallPocketed && this.foulType === FoulType.NONE && this.firstBallHit === this.lowestBall?.id) {
        return true
      }
    }

    if (this.mode === GameMode.STRAIGHT_POOL) {
      if (currentPlayer.score >= this.targetScore) {
        return true
      }
    }

    const activeBalls = balls.filter(b => b.id !== 0 && !b.pocketed)
    if (activeBalls.length === 0 && this.foulType === FoulType.NONE) {
      return true
    }

    if (currentPlayer.consecutiveFouls >= 3) {
      this.foulType = FoulType.THREE_FOULS
      this.foulMessage = '连续三次犯规！'
      return false
    }

    return false
  }

  resolveTurn(balls) {
    this.gameState = GameState.CHECKING

    const isFoul = this.checkFoul()
    const isWin = this.checkWinCondition(balls)

    const currentPlayer = this.players.find(p => p.id === this.currentPlayer)

    if (isFoul) {
      currentPlayer.consecutiveFouls++
    } else {
      currentPlayer.consecutiveFouls = 0
    }

    if (isWin) {
      this.winner = this.currentPlayer
      this.gameState = GameState.GAME_OVER
      currentPlayer.score++
      this.message = `🎉 ${currentPlayer.name} 获胜！`
      return { isFoul: false, isWin: true }
    }

    const validPocketedBalls = this.pocketedThisTurn.filter(id => id !== 0)

    if (!isFoul) {
      if (this.mode === GameMode.STRAIGHT_POOL) {
        currentPlayer.score += validPocketedBalls.length
      }
      currentPlayer.pocketedBalls.push(...validPocketedBalls)
    }

    if (isFoul) {
      this.isFreeBall = true
      this.message = `犯规：${this.foulMessage} 对方获得自由球`
      this.switchPlayer()
      this.breakShot = false
      return { isFoul: true, isWin: false }
    }

    this.breakShot = false

    if (this.anyBallPocketedThisTurn) {
      if (this.mode === GameMode.STRAIGHT_POOL) {
        this.message = `好球！得${validPocketedBalls.length}分，当前${currentPlayer.score}分，继续击球`
      } else {
        this.message = '好球！继续击球'
      }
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
