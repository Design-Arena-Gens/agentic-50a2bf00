export interface Character {
  id: string
  name: string
  emoji: string
  color: string
  animation: string
}

export interface Property {
  id: number
  name: string
  price: number
  rent: number[]
  color: string
  houses: number
  owner: string | null
  mortgaged: boolean
}

export interface Space {
  id: number
  name: string
  type: 'property' | 'railroad' | 'utility' | 'chance' | 'community' | 'tax' | 'go' | 'jail' | 'gotojail' | 'parking' | 'luxury'
  price?: number
  rent?: number[]
  color?: string
  taxAmount?: number
}

export interface Player {
  id: string
  name: string
  character: Character
  money: number
  position: number
  properties: number[]
  isInJail: boolean
  jailTurns: number
  isBankrupt: boolean
  isAI: boolean
  aiDifficulty?: 'easy' | 'medium' | 'hard'
}

export interface AIPlayer {
  name: string
  character: Character
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface GameState {
  players: Player[]
  currentPlayerIndex: number
  boardType: 'classic' | 'modern'
  dice: [number, number]
  lastRoll: number | null
  turnPhase: 'roll' | 'action' | 'trade' | 'end'
  gameLog: string[]
}

export interface TradeOffer {
  fromPlayer: string
  toPlayer: string
  offeredMoney: number
  offeredProperties: number[]
  requestedMoney: number
  requestedProperties: number[]
}
