export const TournamentLevel = {
  LOCAL: 'local',
  REGIONAL: 'regional',
  NATIONAL: 'national',
  INTERNATIONAL: 'international',
  WORLD: 'world'
}

export const TournamentNames = {
  [TournamentLevel.LOCAL]: '地方公开赛',
  [TournamentLevel.REGIONAL]: '地区锦标赛',
  [TournamentLevel.NATIONAL]: '全国锦标赛',
  [TournamentLevel.INTERNATIONAL]: '国际公开赛',
  [TournamentLevel.WORLD]: '世界锦标赛'
}

export const PrizeMoney = {
  [TournamentLevel.LOCAL]: 5000,
  [TournamentLevel.REGIONAL]: 20000,
  [TournamentLevel.NATIONAL]: 100000,
  [TournamentLevel.INTERNATIONAL]: 500000,
  [TournamentLevel.WORLD]: 2000000
}

export const OpponentDifficulty = {
  [TournamentLevel.LOCAL]: 'easy',
  [TournamentLevel.REGIONAL]: 'easy',
  [TournamentLevel.NATIONAL]: 'medium',
  [TournamentLevel.INTERNATIONAL]: 'medium',
  [TournamentLevel.WORLD]: 'hard'
}

const AINames = [
  '张小明', '王大力', '李强', '赵四', '钱进',
  '孙浩', '周杰', '吴迪', '郑远', '冯刚',
  '陈华', '许亮', '何涛', '罗飞', '马超',
  '林峰', '黄磊', '刘东', '徐斌', '朱勇'
]

const AIStyles = ['aggressive', 'defensive', 'balanced']

export class Tournament {
  constructor(startLevel = TournamentLevel.LOCAL) {
    this.currentLevel = startLevel
    this.currentRound = 0
    this.matchesPerLevel = 3
    this.wins = 0
    this.losses = 0
    this.totalPrizeMoney = 0
    this.currentOpponent = null
    this.tournamentHistory = []
    this.playerName = '玩家'
  }

  getTournamentInfo() {
    return {
      level: this.currentLevel,
      levelName: TournamentNames[this.currentLevel],
      round: this.currentRound + 1,
      totalRounds: this.matchesPerLevel,
      wins: this.wins,
      losses: this.losses,
      totalPrizeMoney: this.totalPrizeMoney,
      prizeMoney: PrizeMoney[this.currentLevel],
      opponentDifficulty: OpponentDifficulty[this.currentLevel]
    }
  }

  generateOpponent() {
    const name = AINames[Math.floor(Math.random() * AINames.length)]
    const style = AIStyles[Math.floor(Math.random() * AIStyles.length)]
    const difficulty = OpponentDifficulty[this.currentLevel]

    const baseSkill = {
      easy: 0.3 + Math.random() * 0.2,
      medium: 0.55 + Math.random() * 0.2,
      hard: 0.75 + Math.random() * 0.2
    }

    this.currentOpponent = {
      name,
      difficulty,
      style,
      skillLevel: baseSkill[difficulty],
      avatar: this.getAvatarForStyle(style),
      description: this.getOpponentDescription(difficulty, style)
    }

    return this.currentOpponent
  }

  getAvatarForStyle(style) {
    const avatars = {
      aggressive: '🔥',
      defensive: '🛡️',
      balanced: '⚖️'
    }
    return avatars[style] || '🎱'
  }

  getOpponentDescription(difficulty, style) {
    const diffDesc = {
      easy: '初级选手，经验尚浅',
      medium: '中级选手，有一定实力',
      hard: '顶级选手，技艺精湛'
    }
    const styleDesc = {
      aggressive: '进攻型，善于猛攻',
      defensive: '防守型，稳扎稳打',
      balanced: '全能型，攻守兼备'
    }
    return `${diffDesc[difficulty]}，${styleDesc[style]}`
  }

  recordMatch(isWin, scores) {
    const record = {
      level: this.currentLevel,
      levelName: TournamentNames[this.currentLevel],
      round: this.currentRound,
      isWin,
      opponent: this.currentOpponent,
      scores,
      prize: isWin ? Math.floor(PrizeMoney[this.currentLevel] / this.matchesPerLevel) : 0,
      timestamp: Date.now()
    }

    this.tournamentHistory.push(record)

    if (isWin) {
      this.wins++
      this.totalPrizeMoney += record.prize
      this.currentRound++

      if (this.currentRound >= this.matchesPerLevel) {
        return this.promote()
      }
    } else {
      this.losses++
    }

    return {
      promoted: false,
      finished: false,
      record,
      nextOpponent: null
    }
  }

  promote() {
    const levels = Object.values(TournamentLevel)
    const currentIndex = levels.indexOf(this.currentLevel)

    if (currentIndex < levels.length - 1) {
      this.currentLevel = levels[currentIndex + 1]
      this.currentRound = 0
      const bonus = Math.floor(PrizeMoney[levels[currentIndex]] * 0.5)
      this.totalPrizeMoney += bonus

      return {
        promoted: true,
        finished: false,
        newLevel: this.currentLevel,
        newLevelName: TournamentNames[this.currentLevel],
        bonus,
        nextOpponent: this.generateOpponent()
      }
    } else {
      return {
        promoted: true,
        finished: true,
        isChampion: true,
        totalPrizeMoney: this.totalPrizeMoney,
        totalWins: this.wins,
        totalLosses: this.losses
      }
    }
  }

  isTournamentComplete() {
    return this.currentLevel === TournamentLevel.WORLD &&
      this.currentRound >= this.matchesPerLevel &&
      this.wins >= this.matchesPerLevel
  }

  getProgress() {
    const levels = Object.values(TournamentLevel)
    const currentIndex = levels.indexOf(this.currentLevel)
    const totalProgress = currentIndex * this.matchesPerLevel + this.currentRound
    const totalMatches = levels.length * this.matchesPerLevel
    return {
      percentage: Math.floor((totalProgress / totalMatches) * 100),
      currentLevelProgress: Math.floor((this.currentRound / this.matchesPerLevel) * 100),
      matchesCompleted: totalProgress,
      totalMatches
    }
  }

  getHistory() {
    return this.tournamentHistory
  }

  reset() {
    this.currentLevel = TournamentLevel.LOCAL
    this.currentRound = 0
    this.wins = 0
    this.losses = 0
    this.totalPrizeMoney = 0
    this.tournamentHistory = []
    this.currentOpponent = null
  }
}

export const getAllTournamentLevels = () => {
  return Object.values(TournamentLevel).map(level => ({
    id: level,
    name: TournamentNames[level],
    prize: PrizeMoney[level],
    difficulty: OpponentDifficulty[level],
    matches: 3
  }))
}
